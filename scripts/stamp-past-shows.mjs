#!/usr/bin/env node
/**
 * Which shows have finished?
 *
 * The saved list lives in the browser, so it cannot read data/shows.json to
 * learn that a show is over. This writes the finished ids to a small file that
 * the list can ship with, and the list drops them on load. Run it before a
 * build (and after a scrape) so the file follows the data.
 *
 * Run: node scripts/stamp-past-shows.mjs
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SHOWS = path.join(ROOT, "data/shows.json");
const OUT = path.join(ROOT, "data/past-show-ids.json");

const shows = JSON.parse(await readFile(SHOWS, "utf8"));
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(
  new Date(),
);

// The refresh already records a show when it drops it, so this file can hold
// ids that are no longer in shows.json. Keep them: a night that has finished
// stays finished, and a saved list still has to drop it.
let previous = [];
try {
  const parsed = JSON.parse(await readFile(OUT, "utf8"));
  previous = Array.isArray(parsed.ids) ? parsed.ids.filter((id) => typeof id === "string") : [];
} catch {
  previous = [];
}

const ids = [
  ...new Set([
    ...previous,
    ...(shows.events ?? [])
      .filter((event) => (event.endDate ?? event.date) < today)
      .map((event) => event.id),
  ]),
].sort();

await writeFile(
  OUT,
  `${JSON.stringify({ asOf: today, ids }, null, 2)}\n`,
  "utf8",
);
console.log(`${ids.length} finished show(s) written to data/past-show-ids.json`);
