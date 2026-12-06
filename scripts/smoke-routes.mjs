#!/usr/bin/env node
/**
 * Smoke-tests a running server: every route the guide exposes, the calendar
 * endpoint, the machine-readable files and the search page.
 *
 *   npm run dev            # in one shell
 *   npm run check:routes   # in another
 *
 * Point it elsewhere with `--base=http://127.0.0.1:3001`.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (
  process.argv.find((arg) => arg.startsWith("--base="))?.slice("--base=".length) ??
  process.env.SMOKE_BASE ??
  "http://127.0.0.1:3000"
).replace(/\/$/, "");

const readJson = async (name) =>
  JSON.parse(await readFile(path.join(ROOT, "data", name), "utf8"));

const timeout = (ms) => AbortSignal.timeout(ms);

async function check(route, { marker, contentType, status = 200 } = {}) {
  const url = `${BASE}${route}`;
  try {
    const response = await fetch(url, { signal: timeout(15_000), redirect: "follow" });
    const body = await response.text();

    if (response.status !== status) {
      return { route, ok: false, why: `status ${response.status} (wanted ${status})` };
    }
    if (marker && !body.toLowerCase().includes(marker.toLowerCase())) {
      return { route, ok: false, why: `missing marker "${marker}"` };
    }
    if (contentType) {
      const actual = response.headers.get("content-type") ?? "";
      if (!actual.includes(contentType)) {
        return { route, ok: false, why: `content-type ${actual} (wanted ${contentType})` };
      }
    }
    return { route, ok: true, bytes: body.length };
  } catch (error) {
    return { route, ok: false, why: error.message };
  }
}

/**
 * Every URL the sitemap advertises has to answer. This is the check that was
 * missing when /movies/<id> was listed without a route behind it: a sitemap
 * that 404s is worse than a shorter sitemap.
 */
async function checkSitemapUrls() {
  const xml = await fetch(`${BASE}/sitemap.xml`, { signal: timeout(30_000) })
    .then((response) => (response.ok ? response.text() : ""))
    .catch(() => "");

  const paths = [
    ...new Set(
      [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map((match) => {
          try {
            return new URL(match[1]).pathname;
          } catch {
            return null;
          }
        })
        .filter(Boolean),
    ),
  ];

  if (!paths.length) {
    console.error("\u2717 /sitemap.xml \u2014 no <loc> entries parsed");
    return 1;
  }

  const queue = [...paths];
  const failures = [];

  const worker = async () => {
    while (queue.length) {
      const route = queue.shift();
      try {
        const response = await fetch(`${BASE}${route}`, {
          signal: timeout(30_000),
          redirect: "follow",
        });
        if (response.status >= 400) failures.push(`${route} \u2192 ${response.status}`);
      } catch (error) {
        failures.push(`${route} \u2192 ${error.message}`);
      }
    }
  };

  await Promise.all(Array.from({ length: 8 }, worker));

  if (failures.length) {
    failures.slice(0, 10).forEach((failure) => console.error(`\u2717 sitemap: ${failure}`));
    if (failures.length > 10) console.error(`  \u2026and ${failures.length - 10} more`);
    return failures.length;
  }

  console.log(`\u2713 ${paths.length} sitemap URLs answered`);
  return 0;
}

/**
 * The Open Graph image a page advertises must be attached to a page that
 * exists and must itself render. Checked on /movies, where the image is not a
 * film URL: the slate is one page.
 */
async function checkMoviesImage() {
  const html = await fetch(`${BASE}/movies`, { signal: timeout(20_000) })
    .then((response) => response.text())
    .catch(() => "");

  const match = /<meta property="og:image" content="([^"]+)"/.exec(html);
  if (!match) {
    console.error("\u2717 /movies \u2014 no og:image tag");
    return 1;
  }

  // Keep the path, drop the canonical origin: this checks the route on the
  // server under test, not whatever host the metadata was built for.
  const path = new URL(match[1], BASE);
  const target = `${BASE}${path.pathname}${path.search}`;

  try {
    const image = await fetch(target, { signal: timeout(20_000) });
    const type = image.headers.get("content-type") ?? "";
    if (!image.ok || !type.startsWith("image/")) {
      console.error(`\u2717 ${path.pathname} \u2014 status ${image.status}, content-type ${type}`);
      return 1;
    }
    console.log(`\u2713 ${path.pathname} (${type})`);
    return 0;
  } catch (error) {
    console.error(`\u2717 ${path.pathname} \u2014 ${error.message}`);
    return 1;
  }
}

async function main() {
  const [shows, movies, places] = await Promise.all([
    readJson("shows.json"),
    readJson("movies.json"),
    readJson("places.json"),
  ]);

  const show = shows.events?.[0];
  const movie = movies.events?.[0];
  const place = places[0];
  const pricedShow = shows.events?.find((event) => event.priceFrom != null);

  const routes = [
    ["/", "Èkó Season"],
    ["/tonight", "Tonight in Lagos"],
    ["/shows", "Big shows"],
    ["/movies", "Movies in Lagos"],
    ["/places", "Every place in the guide"],
    ["/places/area/lekki", "Lekki"],
    ["/search?q=lekki", "Find anything in the guide"],
    ["/practicalities", "Emergency numbers"],
    ["/weather", "Lagos"],
    ["/sitemap.xml", "<urlset"],
    ["/robots.txt", "Sitemap"],
  ];

  if (show) routes.push([`/shows/${show.id}`, show.title]);
  if (place) routes.push([`/places/${place.id}`, place.name]);
  if (movie) routes.push(["/movies", movie.title]);

  let failures = 0;

  for (const [route, marker] of routes) {
    const result = await check(route, { marker });
    if (result.ok) {
      console.log(`✓ ${route} (${result.bytes} bytes)`);
    } else {
      failures += 1;
      console.error(`✗ ${route} — ${result.why}`);
    }
  }

  // The calendar endpoint must be a downloadable .ics with a VEVENT in it.
  const calendarRoute = pricedShow
    ? `/api/calendar?shows=${encodeURIComponent(pricedShow.id)}`
    : "/api/calendar";
  const calendar = await fetch(`${BASE}${calendarRoute}`, { signal: timeout(15_000) })
    .then((response) => response.text())
    .catch(() => "");
  if (calendar.includes("BEGIN:VCALENDAR") && calendar.includes("BEGIN:VEVENT")) {
    console.log(`✓ ${calendarRoute} (valid iCalendar body)`);
  } else {
    failures += 1;
    console.error(`✗ ${calendarRoute} — no VCALENDAR/VEVENT in the response`);
  }

  failures += await checkSitemapUrls();
  failures += await checkMoviesImage();

  console.log(
    failures === 0
      ? `\n✓ ${routes.length + 1} routes ok against ${BASE}, every sitemap URL answers`
      : `\n✗ ${failures} check(s) failed against ${BASE}`,
  );
  if (failures > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
