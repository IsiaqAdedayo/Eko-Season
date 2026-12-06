#!/usr/bin/env node
/**
 * Monthly climate normals for Lagos, from the Open-Meteo historical archive
 * (ERA5 reanalysis, CC BY 4.0).
 *
 *   node scripts/fetch-climate.mjs
 *
 * Writes data/climate.json. The page reads that file rather than the API at
 * request time: a norm is a 30-year average, so refetching it per request would
 * be theatre. Re-run this when you want a newer baseline and change PERIOD
 * below; the page states the period it is quoting.
 *
 * Nothing here is a forecast. `npm run weather` data (lib/weather.ts) is the
 * seven-day view; this is what the months usually do.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Lagos Island. The archive snaps to its nearest 0.05° cell. */
const LAT = 6.5244;
const LON = 3.3792;
const PERIOD = { start: "1991-01-01", end: "2020-12-31" };
/** A day counts as wet at 1 mm or more — enough to change a plan. */
const WET_MM = 1;

const url =
  `https://archive-api.open-meteo.com/v1/archive?` +
  `latitude=${LAT}&longitude=${LON}` +
  `&start_date=${PERIOD.start}&end_date=${PERIOD.end}` +
  `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum` +
  `&timezone=${encodeURIComponent("Africa/Lagos")}`;

const response = await fetch(url, {
  signal: AbortSignal.timeout(120_000),
  headers: { "user-agent": "EkoseasonClimate/1.0 (monthly normals)" },
});

if (!response.ok) {
  console.error(`Archive request failed: ${response.status} ${response.statusText}`);
  process.exit(1);
}

const { daily, latitude, longitude, elevation } = await response.json();
const days = daily.time.length;

/** Per calendar month, per year, so each year weighs the same. */
const perMonth = Array.from({ length: 12 }, () => new Map());

for (let i = 0; i < days; i += 1) {
  const date = daily.time[i];
  const year = date.slice(0, 4);
  const month = Number(date.slice(5, 7));
  const bucket = perMonth[month - 1];
  const entry =
    bucket.get(year) ??
    { maxSum: 0, maxN: 0, minSum: 0, minN: 0, rain: 0, wet: 0, days: 0 };

  const high = daily.temperature_2m_max[i];
  const low = daily.temperature_2m_min[i];
  const rain = daily.precipitation_sum[i];

  if (typeof high === "number") {
    entry.maxSum += high;
    entry.maxN += 1;
  }
  if (typeof low === "number") {
    entry.minSum += low;
    entry.minN += 1;
  }
  if (typeof rain === "number") {
    entry.rain += rain;
    if (rain >= WET_MM) entry.wet += 1;
  }
  entry.days += 1;

  bucket.set(year, entry);
}

const round = (value, places) => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

const months = perMonth.map((bucket, index) => {
  const years = [...bucket.values()];
  const yearCount = years.length;
  const mean = (field) =>
    years.reduce((total, entry) => total + entry[field], 0) / yearCount;

  return {
    month: index + 1,
    highC: round(mean("maxSum") / mean("maxN"), 1),
    lowC: round(mean("minSum") / mean("minN"), 1),
    rainMm: Math.round(mean("rain")),
    wetDays: round(mean("wet"), 1),
    daysPerMonth: Math.round(mean("days")),
    years: yearCount,
  };
});

const payload = {
  source: "Open-Meteo Historical Weather API (ERA5 reanalysis, CC BY 4.0)",
  sourceUrl: "https://open-meteo.com/en/docs/historical-weather-api",
  location: {
    name: "Lagos",
    lat: Number(latitude),
    lon: Number(longitude),
    elevationM: elevation ?? null,
  },
  period: `${PERIOD.start.slice(0, 4)}–${PERIOD.end.slice(0, 4)}`,
  wetDayThresholdMm: WET_MM,
  generatedAt: new Date().toISOString().slice(0, 10),
  months,
};

await writeFile(
  path.join(ROOT, "data", "climate.json"),
  `${JSON.stringify(payload, null, 2)}\n`,
  "utf8",
);

console.log(
  `✓ data/climate.json — ${months.length} months, ${payload.period}, ` +
    `${days} days from ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
);
for (const m of months) {
  console.log(
    `  ${String(m.month).padStart(2, "0")}  ${m.highC.toFixed(1)}°/${m.lowC.toFixed(1)}°  ` +
      `${String(m.rainMm).padStart(3, " ")} mm  ${m.wetDays} wet days`,
  );
}
