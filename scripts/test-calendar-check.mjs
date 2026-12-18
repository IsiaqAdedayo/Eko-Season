#!/usr/bin/env node
/**
 * Tests for scripts/import-detty-calendar.mjs --check.
 *
 * The calendar table is hand-kept, so the only thing that keeps it honest is the
 * check exiting non-zero when data/shows.json drifts from it. That check runs in
 * `npm test` and after every scrape, and neither of those would notice if the
 * check itself started passing everything.
 *
 * Each case writes a fixture copy of a clean shows.json, breaks one thing, runs
 * the real script against it with --data, and asserts the exit code and the line
 * it prints.
 */
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

import {
  ALIASES,
  CALENDAR,
  SOURCE,
  desired,
} from "./import-detty-calendar.mjs";

const dir = await mkdtemp(path.join(os.tmpdir(), "eko-calendar-"));

let passed = 0;
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${name}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

/** A file that is in step with the table: every row, plus the covered rows. */
const clean = () => [
  ...CALENDAR.map(desired),
  ...ALIASES.map((alias) => ({
    id: alias.id,
    title: alias.poster,
    date: alias.date,
    source: "Another Lagos feed",
  })),
];

/**
 * The check follows the real date, so the test pins one: 2026-12-01 keeps
 * every table row in the future and makes the past-row case deliberate.
 */
const TODAY = "--today=2026-12-01";

async function run(events, today = TODAY) {
  const file = path.join(dir, `shows-${Math.random().toString(16).slice(2)}.json`);
  await writeFile(
    file,
    `${JSON.stringify({ updatedAt: "2026-12-06T00:00:00.000Z", events }, null, 2)}\n`,
    "utf8",
  );
  const result = spawnSync(
    process.execPath,
    ["scripts/import-detty-calendar.mjs", "--check", "--data", file, today],
    { encoding: "utf8" },
  );
  return {
    status: result.status,
    output: `${result.stdout}${result.stderr}`,
  };
}

console.log("calendar check");

{
  const result = await run(clean());
  check("a file in step with the table passes", result.status === 0, result.output);
  check(
    "and says so",
    /data is in step with the calendar table/.test(result.output),
    result.output,
  );
}

{
  const missing = CALENDAR[0];
  const events = clean().filter((event) => event.id !== missing.id);
  const result = await run(events);
  check("a dropped calendar row fails", result.status === 1, result.output);
  check(
    "and names the row as missing",
    result.output.includes(`(not in the file)`) && result.output.includes(missing.title),
    result.output,
  );
}

{
  const drifted = CALENDAR.find((row) => row.venue);
  const events = clean().map((event) =>
    event.id === drifted.id ? { ...event, venue: "Somewhere Else Entirely" } : event,
  );
  const result = await run(events);
  check("a changed field fails", result.status === 1, result.output);
  check(
    "and reports the field, before and after",
    result.output.includes(`(${drifted.id})`) &&
      result.output.includes("venue: Somewhere Else Entirely → " + drifted.venue),
    result.output,
  );
}

{
  const events = [
    ...clean(),
    { ...desired(CALENDAR[0]), id: "stray-calendar-row", title: "A Row The Table Forgot" },
  ];
  const result = await run(events);
  check("a stray row carrying the calendar's source fails", result.status === 1, result.output);
  check(
    "and lists it as not on the table",
    /not on this calendar table/.test(result.output) &&
      result.output.includes("stray-calendar-row"),
    result.output,
  );
}

{
  // A finished night leaves the file with the next scrape. That is not drift —
  // the check ran on 2026-12-14 against a file the morning refresh had just
  // cleared, and failed on twelve shows that were already over.
  const events = clean().filter((event) => event.id !== CALENDAR[0].id);
  const result = await run(events, "--today=2027-01-15");
  check(
    "a finished row the refresh dropped does not fail",
    result.status === 0 && /already past, not checked/.test(result.output),
    result.output,
  );
}

{
  const events = [
    ...clean(),
    { ...desired(CALENDAR[0]), id: "past-stray-row", title: "A Past Stray" },
  ];
  const result = await run(events, "--today=2027-01-15");
  check(
    "a past stray row is left to the next refresh",
    result.status === 0 && !result.output.includes("past-stray-row"),
    result.output,
  );
}

{
  // Drift is reported, not applied: --check must leave the file byte-for-byte.
  const file = path.join(dir, "readonly.json");
  const events = clean().filter((event) => event.id !== CALENDAR[1].id);
  const before = `${JSON.stringify({ updatedAt: "2026-12-06T00:00:00.000Z", events }, null, 2)}\n`;
  await writeFile(file, before, "utf8");
  spawnSync(process.execPath, [
    "scripts/import-detty-calendar.mjs",
    "--check",
    "--data",
    file,
  ]);
  check("--check writes nothing", (await readFile(file, "utf8")) === before);
}

await rm(dir, { recursive: true, force: true });

console.log(
  failures.length === 0
    ? `\n✓ calendar check: ${passed} assertions (source: ${SOURCE.name})`
    : `\n✗ calendar check: ${failures.length} failed\n  - ${failures.join("\n  - ")}`,
);
process.exit(failures.length === 0 ? 0 : 1);
