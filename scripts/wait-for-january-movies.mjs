#!/usr/bin/env node
/**
 * Watch for a real January 2027 Nollywood cinema release page.
 *
 * This does not add anything to the slate. It only reports when one of the two
 * tracked publishers actually has a page that looks like a January 2027
 * Nollywood cinema release listing.
 *
 *   node scripts/wait-for-january-movies.mjs
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const SOURCES_FILE = path.join(ROOT, "data/movie-sources.json");

const UA =
  "EkoseasonJanuaryMovieWatch/1.0 (Nollywood January 2027 page watch)";
const REQUEST_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 2;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchText(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "text/html,application/json" },
      redirect: "follow",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok)
      throw new Error(`${res.status} ${res.statusText} — ${url}`);
    return await res.text();
  } catch (error) {
    if (attempt >= MAX_ATTEMPTS) throw error;
    await sleep(600 * attempt);
    return fetchText(url, attempt + 1);
  }
}

/** Is this text a genuine January 2027 Nollywood cinema release page? */
function looksLikeJanuary2027NollywoodPage(html, sourceName) {
  const text = String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Must actually mention January and 2027.
  if (!/\bJanuary\b/i.test(text) || !/\b2027\b/i.test(text)) {
    return false;
  }

  // Must be about Nollywood Nigerian cinema releases, not a random January
  // mention on an unrelated article.
  const nollywood = /\b(nollywood|nigerian (movies|films|cinema|cinemas))\b/i.test(
    text,
  );
  if (!nollywood) return false;

  // Must look like a release slate, not just a January date buried in a
  // paragraph.
  const slateSignal =
    /\b(release(?:s)?|releasing|coming (to|in)|in (nigerian )?cinemas|cinema releases?)\b/i.test(
      text,
    ) ||
    /(release|cinema) date/i.test(text);
  if (!slateSignal) return false;

  // Be sceptical of pages that are obviously the old December page renamed
  // by a crawler. A real January page should say January more than it says
  // December as the lead month.
  const januaryCount = (text.match(/\bJanuary\b/gi) || []).length;
  const decemberCount = (text.match(/\bDecember\b/gi) || []).length;
  if (decemberCount > januaryCount) return false;

  return true;
}

async function main() {
  let sources;
  try {
    sources = JSON.parse(await readFile(SOURCES_FILE, "utf8"));
  } catch (error) {
    console.error(`Cannot read ${SOURCES_FILE}: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const targets = sources.sources ?? [];
  const januaryUrls = targets
    .filter((source) => {
      const name = String(source.name ?? "");
      const url = String(source.url ?? "");
      return (
        url.includes("naijasabi.com.ng") ||
        url.includes("africanmoviedb.com")
      );
    })
    .map((source) => ({ name: source.name, url: source.url }));

  if (januaryUrls.length === 0) {
    console.log("No NaijaSabi or African Movie Database URL in data/movie-sources.json");
    return;
  }

  const checkedAt = new Date().toISOString();
  const findings = [];

  for (const { name, url } of januaryUrls) {
    try {
      const html = await fetchText(url);
      if (looksLikeJanuary2027NollywoodPage(html, name)) {
        findings.push({ name, url, status: "candidate" });
        console.log(
          `! ${name} — possible January 2027 Nollywood cinema release page found: ${url}`,
        );
      } else {
        console.log(`- ${name} — no January 2027 Nollywood cinema release page found`);
      }
    } catch (error) {
      console.error(`! ${name} — fetch failed: ${error.message}`);
      findings.push({ name, url, status: "failed" });
    }
    await sleep(400);
  }

  console.log(
    `${checkedAt} — checked ${januaryUrls.length} publisher(s); ${findings.filter((f) => f.status === "candidate").length} candidate(s)`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
