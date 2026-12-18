#!/usr/bin/env node
/**
 * Resolve one curated film's poster from TMDB and, if it finds one, run the
 * same cover checks as scripts/check-movie-cover.mjs before writing it.
 *
 * This does not turn the cover rule on. If the rule is OFF, or the image URL
 * fails, or the TMDB credit is missing, nothing is written.
 *
 * Usage:
 *   node scripts/fetch-tmdb-cover.mjs <filmId> [title]
 *
 * If title is omitted, the script reads the title from data/movies-curated.json
 * for the given filmId and uses that.
 *
 * Nothing is written unless a reachable poster URL passes all cover checks.
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmdbPoster } from "../lib/tmdb.mjs";
import { verifyCover } from "./check-movie-cover.mjs";

const [ , , filmId, titleArg ] = process.argv;

if (!filmId) {
  console.error("Usage: node scripts/fetch-tmdb-cover.mjs <filmId> [title]");
  process.exit(2);
}

const curatedPath = new URL("../data/movies-curated.json", import.meta.url);

if (!existsSync(curatedPath)) {
  console.error(`Cannot find ${curatedPath}`);
  process.exit(2);
}

const curated = JSON.parse(readFileSync(curatedPath, "utf8"));

const entry = (curated.entries ?? []).find((e) => e.id === filmId);
if (!entry) {
  console.error(`No curated entry with id=${filmId}`);
  process.exit(2);
}

const title = titleArg ?? entry.title;
if (!title) {
  console.error(`Curated entry ${filmId} has no title`);
  process.exit(2);
}

const year = entry.playFrom ? Number(String(entry.playFrom).slice(0, 4)) : undefined;

console.log(`Looking up TMDB poster for ${title}${year ? ` (${year})` : ""} (${filmId})...`);

const poster = await tmdbPoster(title, Number.isFinite(year) ? year : undefined);

if (!poster.url) {
  console.log("No TMDB poster found.");
  if (poster.note) console.log(`Reason: ${poster.note}`);
  process.exit(0);
}

console.log(`Found TMDB poster: ${poster.url}`);
console.log(`  title:      ${poster.title ?? "—"}`);
console.log(`  year:       ${poster.releaseYear ?? "—"}`);
console.log(`  tmdbId:     ${poster.tmdbId ?? "—"}`);

// Do not overwrite an existing cover unless the caller has rerun the verifier.
if (entry.cover) {
  console.log(`Entry already has a cover: ${entry.cover}`);
  console.log("Leaving the existing cover in place.");
  process.exit(0);
}

const coverCreditUrl = poster.tmdbId
  ? `https://www.themoviedb.org/movie/${poster.tmdbId}`
  : null;

const candidate = {
  ...entry,
  cover: poster.url,
  coverCredit: "TMDB",
  coverCreditUrl,
};

const check = await verifyCover({
  entry: candidate,
  coverUrl: poster.url,
  ruleEnabled: curated.coverRule?.enabled === true,
});

for (const line of check.lines) console.log(line);

if (!check.ok) {
  console.error("Cover checks failed. Nothing was written.");
  process.exit(1);
}

entry.cover = poster.url;
entry.coverAlt = `Poster for ${title}`;
entry.coverCredit = "TMDB";
entry.coverCreditUrl = coverCreditUrl;

writeFileSync(curatedPath, JSON.stringify(curated, null, 2) + "\n", "utf8");
console.log(`Wrote checked TMDB poster and credit into ${curatedPath} for ${filmId}`);
process.exit(0);
