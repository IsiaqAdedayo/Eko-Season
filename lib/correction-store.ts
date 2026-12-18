import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { neon } from "@neondatabase/serverless";

import type { CorrectionDraft } from "./corrections";

/**
 * Where corrections live.
 *
 * A deployed host throws its file system away with the instance, so the records
 * go to Postgres when a connection string is set. Mail is still the primary
 * record: the route mails first and writes second, so a report is never kept
 * only here.
 *
 * Without a connection string the store is `data/corrections.json`, which is
 * what dev, the tests and a laptop use. `npm run corrections` speaks to the same
 * Postgres when the URL is in the environment.
 */
const FILE = path.join(process.cwd(), "data", "corrections.json");

/** Neon hands the string over as DATABASE_URL; Vercel's integration as POSTGRES_URL. */
const DATABASE_URL =
  process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? null;

/** The table is made on first use: no migration step to forget. */
const SCHEMA = `
  create table if not exists corrections (
    id text primary key,
    status text not null,
    created_at timestamptz not null,
    record jsonb not null
  )
`;

export type Correction = CorrectionDraft & {
  id: string;
  createdAt: string;
  status: "open" | "resolved";
  resolvedAt: string | null;
  resolution: string | null;
  /**
   * The date the row's verified date was moved to when this was resolved.
   * Null for rows without a per-row verified date (shows and films are
   * rewritten from their feeds).
   */
  verifiedAt: string | null;
};

export type ReadError = {
  readonly kind: "read-error";
  /** Something other than a missing store: a corrupt file, a permissions error, a host that could not be reached. */
  readonly error: Error;
};

const asError = (error: unknown) =>
  error instanceof Error ? error : new Error(String(error));

const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

/** Create the table once per process; a failure is not cached. */
async function ensureSchema() {
  if (!sql) throw new Error("No database configured.");
  // Always create on first use in this process; do not cache a failure.
  await sql.query(SCHEMA);
}

/**
 * The corrections, oldest first. When the store cannot be read, the error is
 * returned so the page can say so rather than pretending nothing was ever
 * recorded. An empty store is not an error.
 */
export async function listCorrections()
  : Promise<{ ok: true; items: Correction[] } | { ok: false; error: ReadError }>
{
  if (sql) {
    try {
      await ensureSchema();
      const rows = await sql`select record from corrections order by created_at asc`;
      return { ok: true, items: rows.map((row) => row.record as Correction) };
    } catch (error) {
      return { ok: false, error: { kind: "read-error", error: asError(error) } };
    }
  }

  try {
    const raw = await readFile(FILE, "utf8");
    const parsed = JSON.parse(raw);
    return { ok: true, items: Array.isArray(parsed) ? (parsed as Correction[]) : [] };
  } catch (error) {
    if (error instanceof Error && ((error as NodeJS.ErrnoException).code === "ENOENT")) {
      return { ok: true, items: [] };
    }
    return { ok: false, error: { kind: "read-error", error: asError(error) } };
  }
}

function newId(now: Date) {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6);
  return `c-${day}-${suffix}`;
}

/** `id` lets the caller quote the same reference in a mail it sent first. */
export async function addCorrection(
  draft: CorrectionDraft,
  id?: string,
): Promise<Correction> {
  const now = new Date();
  const record: Correction = {
    id: id ?? newId(now),
    createdAt: now.toISOString(),
    status: "open",
    resolvedAt: null,
    resolution: null,
    verifiedAt: null,
    ...draft,
  };

  if (sql) {
    await ensureSchema();
    await sql`
      insert into corrections (id, status, created_at, record)
      values (${record.id}, ${record.status}, ${record.createdAt}, ${JSON.stringify(record)}::jsonb)
      on conflict (id) do nothing
    `;
    return record;
  }

  const result = await listCorrections();
  if (!result.ok) {
    throw new Error(
      `Cannot record a correction: the store could not be read (${result.error.error.message}).`,
    );
  }
  const items = result.items;
  items.push(record);
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, `${JSON.stringify(items, null, 2)}\n`, "utf8");
  return record;
}

/**
 * Save a record that was read earlier: the resolve command marks a report, and
 * a place's check date moves in the same step (that part is still a file edit).
 */
export async function updateCorrection(record: Correction): Promise<Correction> {
  if (sql) {
    await ensureSchema();
    await sql`
      insert into corrections (id, status, created_at, record)
      values (${record.id}, ${record.status}, ${record.createdAt}, ${JSON.stringify(record)}::jsonb)
      on conflict (id) do update set status = excluded.status, record = excluded.record
    `;
    return record;
  }

  const result = await listCorrections();
  if (!result.ok) {
    throw new Error(
      `Cannot save a correction: the store could not be read (${result.error.error.message}).`,
    );
  }
  const items = result.items.map((item) => (item.id === record.id ? record : item));
  await writeFile(FILE, `${JSON.stringify(items, null, 2)}\n`, "utf8");
  return record;
}

export { FILE as CORRECTIONS_FILE };
