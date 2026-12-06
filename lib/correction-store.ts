import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CorrectionDraft } from "./corrections";

/**
 * Server-only. Corrections live beside the data they describe so the resolve
 * command can update both in one step.
 *
 * The file is written with the node runtime, which works on a machine or a
 * Node host. On a read-only/serverless filesystem the write throws and the
 * route reports it rather than pretending the correction was kept.
 */
const FILE = path.join(process.cwd(), "data", "corrections.json");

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
  /** Something other than a missing file: a corrupt store, a permissions error, a host that could not be reached. */
  readonly error: Error;
};

/**
 * The store is best-effort on the deployed host. When it can be read, return
 * the corrections. When it cannot, return the error so the page can say so
 * rather than pretending nothing has ever been resolved.
 *
 * A missing file is not an error: it means no corrections have been recorded
 * yet, which is the same as an empty list.
 */
export async function listCorrections()
  : Promise<{ ok: true; items: Correction[] } | { ok: false; error: ReadError }>
{
  try {
    const raw = await readFile(FILE, "utf8");
    const parsed = JSON.parse(raw);
    return { ok: true, items: Array.isArray(parsed) ? (parsed as Correction[]) : [] };
  } catch (error) {
    if (error instanceof Error && ((error as NodeJS.ErrnoException).code === "ENOENT")) {
      return { ok: true, items: [] };
    }
    return {
      ok: false,
      error: { kind: "read-error", error: error instanceof Error ? error : new Error(String(error)) },
    };
  }
}

function newId(now: Date) {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6);
  return `c-${day}-${suffix}`;
}

export async function addCorrection(
  draft: CorrectionDraft,
): Promise<Correction> {
  const result = await listCorrections();
  if (!result.ok) {
    throw new Error(
      `Cannot record a correction: the store could not be read (${result.error.error.message}).`,
    );
  }
  const items = result.items;
  const now = new Date();
  const record: Correction = {
    id: newId(now),
    createdAt: now.toISOString(),
    status: "open",
    resolvedAt: null,
    resolution: null,
    verifiedAt: null,
    ...draft,
  };

  items.push(record);
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, `${JSON.stringify(items, null, 2)}\n`, "utf8");
  return record;
}

export { FILE as CORRECTIONS_FILE };
