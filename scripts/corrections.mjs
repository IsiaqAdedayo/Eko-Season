#!/usr/bin/env node
/**
 * Corrections, from the other side of the form.
 *
 *   npm run corrections                 open corrections, newest last
 *   npm run corrections -- list --all   include resolved ones
 *   npm run corrections -- resolve c-20261201-ab12 --note "closed, sign removed"
 *   npm run corrections -- resolve c-20261201-ab12 --dry-run
 *
 * Resolving a place correction sets that place's `verifiedAt` to the day it
 * was resolved, which is what "we checked this" means on the card and what the
 * check-health clock reads. Show and film rows are rewritten from their feeds,
 * so they have no per-row verified date to move; the resolution is still
 * recorded here.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORRECTIONS = path.join(ROOT, "data", "corrections.json");
const PLACES = path.join(ROOT, "data", "places.json");

/**
 * The same store the site writes to: Postgres when a URL is set, the file
 * otherwise. `npm run corrections` loads .env.local, so the deployed database
 * is what this command edits.
 */
const DATABASE_URL = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? null;
const sql = DATABASE_URL ? (await import("@neondatabase/serverless")).neon(DATABASE_URL) : null;

async function listAll() {
  await sql`create table if not exists corrections (
    id text primary key,
    status text not null,
    created_at timestamptz not null,
    record jsonb not null
  )`;
  const rows =
    await sql`select record from corrections order by created_at asc`;
  return rows.map((row) => row.record);
}

async function saveOne(item) {
  if (sql) {
    await sql`
      insert into corrections (id, status, created_at, record)
      values (${item.id}, ${item.status}, ${item.createdAt}, ${JSON.stringify(item)}::jsonb)
      on conflict (id) do update set status = excluded.status, record = excluded.record
    `;
    return;
  }
  const items = await readJson(CORRECTIONS, []);
  await writeJson(
    CORRECTIONS,
    items.map((entry) => (entry.id === item.id ? item : entry)),
  );
}

const today = () => new Date().toISOString().slice(0, 10);

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJson(file, value) {
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function flag(args, name) {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? null : (args[index + 1] ?? true);
}

function short(value, max = 96) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

async function list(args) {
  const items = await listAll();
  const showAll = args.includes("--all");
  const rows = showAll ? items : items.filter((item) => item.status !== "resolved");

  if (!rows.length) {
    console.log(
      showAll
        ? "No corrections recorded yet."
        : "No open corrections. (--all shows resolved ones too.)",
    );
    return;
  }

  for (const item of rows) {
    const mark = item.status === "resolved" ? "✓" : "•";
    console.log(`${mark} ${item.id}  ${item.createdAt.slice(0, 10)}  ${item.issue}`);
    console.log(`  row:    ${item.label || "(none)"}${item.row ? ` [${item.row}]` : ""}`);
    console.log(`  page:   ${item.page || "(not given)"}`);
    console.log(`  detail: ${short(item.detail, 240)}`);
    if (item.email) console.log(`  reply:  ${item.email}`);
    if (item.status === "resolved") {
      console.log(`  resolved: ${item.resolvedAt?.slice(0, 10)} ${item.resolution ?? ""}`);
    }
    console.log("");
  }

  const open = items.filter((item) => item.status !== "resolved").length;
  console.log(`${open} open, ${items.length - open} resolved.`);
}

async function resolve(args) {
  const id = args.find((arg) => !arg.startsWith("--"));
  if (!id) {
    console.error("Which correction? Pass its id, e.g. c-20261201-ab12.");
    process.exitCode = 1;
    return;
  }

  const dryRun = args.includes("--dry-run");
  const note = flag(args, "note");
  const items = await listAll();
  const item = items.find((entry) => entry.id === id || entry.id.startsWith(id));

  if (!item) {
    console.error(`No correction matching "${id}".`);
    process.exitCode = 1;
    return;
  }

  if (item.status === "resolved") {
    console.log(`${item.id} is already resolved (${item.resolvedAt?.slice(0, 10)}).`);
    return;
  }

  const stamp = today();
  let stamped = null;

  if (item.kind === "place" && item.row) {
    const places = await readJson(PLACES, []);
    const place = places.find((entry) => entry.id === item.row);

    if (!place) {
      console.warn(`Place "${item.row}" is not in data/places.json — nothing stamped.`);
    } else {
      stamped = { id: place.id, name: place.name, from: place.verifiedAt ?? null, to: stamp };
      if (!dryRun) {
        place.verifiedAt = stamp;
        await writeJson(PLACES, places);
      }
    }
  }

  if (!dryRun) {
    item.status = "resolved";
    item.resolvedAt = new Date().toISOString();
    item.resolution = typeof note === "string" ? note : null;
    // Recorded so the public log can say what the check moved, not just that
    // something was closed.
    item.verifiedAt = stamped ? stamped.to : null;
    await saveOne(item);
  }

  console.log(`${dryRun ? "[dry run] " : ""}${item.id} resolved — ${item.label || item.page}`);
  if (stamped) {
    console.log(
      `  verifiedAt: ${stamped.from ?? "(none)"} → ${stamped.to}  (${stamped.name})`,
    );
  } else if (item.kind === "place") {
    console.log("  verifiedAt: unchanged, no matching place row");
  } else {
    console.log(
      `  ${item.kind} rows are rewritten from their feed; no per-row verified date to move.`,
    );
  }
  if (dryRun) console.log("  nothing written");
}

const args = process.argv.slice(2);
const command = args[0] && !args[0].startsWith("--") ? args.shift() : "list";

if (command === "resolve") await resolve(args);
else if (command === "list") await list(args);
else {
  console.error(`Unknown command "${command}". Use: list, resolve <id>`);
  process.exitCode = 1;
}
