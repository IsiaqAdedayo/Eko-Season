#!/usr/bin/env node
/**
 * Cover checker for one curated film.
 *
 * The current rule state is read from data/movies-curated.json.
 *
 * For a film with a cover, it checks:
 *   1) the URL returns a real image — a direct fetch gives an image MIME type
 *      and a usable payload, not an HTML page or an empty body;
 *   2) the cover rule is ON;
 *   3) the cover credit is a TMDB credit — coverCredit is "TMDB",
 *      coverCreditUrl is a TMDB movie page, and the cover URL is from TMDB's
 *      image host.
 *
 * A film with no cover is reported as using the neutral fallback illustration.
 *
 * Usage:
 *   node scripts/check-movie-cover.mjs <filmId> [coverUrl]
 */

import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const MIME_IMAGE = /^\s*image\//i;
const MIME_HTML = /^\s*text\/html/i;
const CONTENT_TOO_SMALL = 200;
const CONTENT_TOO_LARGE = 8_000_000;

async function fetchHead(url) {
  return fetch(url, { method: "HEAD", redirect: "follow" });
}

async function fetchBodySize(url) {
  const res = await fetch(url, { redirect: "follow" });
  const buf = await res.arrayBuffer();
  return { status: res.status, type: res.headers.get("content-type") ?? "", size: buf.byteLength };
}

/**
 * Run the three cover checks for one entry.
 * Returns { ok, lines } so another script can use the same checks before writing.
 */
export async function verifyCover({ entry, coverUrl, ruleEnabled }) {
  const lines = [];
  let failed = false;

  if (entry.cover && coverUrl !== entry.cover) {
    lines.push(`1) FAIL — given cover URL does not match the entry cover: ${entry.cover}`);
    return { ok: false, lines };
  }

  let head;
  try {
    head = await fetchHead(coverUrl);
  } catch (err) {
    lines.push(`1) FAIL — cannot reach ${coverUrl}: ${err.message}`);
    return { ok: false, lines };
  }

  const contentType = head.headers.get("content-type") ?? "";
  if (!MIME_IMAGE.test(contentType)) {
    lines.push(`1) FAIL — URL does not return an image: content-type=${contentType}`);
    return { ok: false, lines };
  }

  const body = await fetchBodySize(coverUrl);
  if (body.status >= 400) {
    lines.push(`1) FAIL — server returned status ${body.status}`);
    return { ok: false, lines };
  }
  if (MIME_HTML.test(body.type)) {
    lines.push(`1) FAIL — URL returned HTML instead of an image: ${coverUrl}`);
    return { ok: false, lines };
  }
  if (body.size < CONTENT_TOO_SMALL) {
    lines.push(`1) FAIL — response too small for a real image: ${body.size} bytes`);
    return { ok: false, lines };
  }
  if (body.size > CONTENT_TOO_LARGE) {
    lines.push(`1) FAIL — response too large to trust as a poster: ${body.size} bytes`);
    return { ok: false, lines };
  }

  lines.push(`1) PASS — ${coverUrl} returns a reachable image (${body.type}, ${body.size} bytes).`);

  if (!ruleEnabled) {
    lines.push("2) FAIL — the cover rule is OFF. Do not use a cover until the rule is ON.");
    failed = true;
  } else {
    lines.push("2) PASS — the cover rule is ON.");
  }

  const creditOk =
    entry.coverCredit === "TMDB" &&
    typeof entry.coverCreditUrl === "string" &&
    /^https:\/\/www\.themoviedb\.org\/movie\/\d+$/.test(entry.coverCreditUrl) &&
    /^https:\/\/image\.tmdb\.org\/t\/p\//.test(entry.cover);

  if (creditOk) {
    lines.push(`3) PASS — TMDB cover credit: ${entry.coverCreditUrl}`);
  } else {
    lines.push(
      `3) FAIL — expected a TMDB credit on the entry (coverCredit="TMDB", a themoviedb.org movie URL, and an image.tmdb.org cover URL).`,
    );
    failed = true;
  }

  return { ok: !failed, lines };
}

async function main() {
  const [ , , filmId, coverUrlArg ] = process.argv;

  if (!filmId) {
    console.error("Usage: node scripts/check-movie-cover.mjs <filmId> [coverUrl]");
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

  const ruleEnabled = curated.coverRule?.enabled === true;
  const coverUrl = coverUrlArg ?? entry.cover ?? null;

  console.log(`Film: ${entry.title} (${filmId})`);
  console.log(`Rule state: ${ruleEnabled ? "ON" : "OFF"}`);

  if (!coverUrl) {
    console.log("Cover: none on file.");
    console.log("Fallback: neutral illustration at /images/movies-fallback.svg.");
    console.log('Fallback alt: "Illustration only — not the film’s poster".');
    process.exit(0);
  }

  const result = await verifyCover({ entry, coverUrl, ruleEnabled });
  for (const line of result.lines) console.log(line);
  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("Unexpected error:", err);
    process.exit(2);
  });
}
