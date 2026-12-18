#!/usr/bin/env node
/**
 * The What To Do In Lagos calendar import, kept in the repo.
 *
 * The first Detty December import lived in a throwaway script: the poster's 48
 * rows, the aliases for the ones the site already carried, and the venue detail
 * each organiser published were one conversation's work and nothing else. This
 * file is that work, so next season is a diff:
 *
 *   node scripts/import-detty-calendar.mjs --check
 *
 * prints every calendar row whose date, venue, area, price, ticket link or
 * wording has drifted from data/shows.json, and exits non-zero when there is
 * any. Run it with no flag to apply the table (it only ever touches rows that
 * carry this calendar's source).
 *
 * A new season means a new SOURCE and CALENDAR, not a new script. Poster rows
 * that an existing (richer) scraped row already covers go in ALIASES, so they
 * are never listed twice; anything the calendar does not publish — a venue, a
 * price, a ticket link — is left out of the table rather than guessed.
 *
 * Options:
 *   --check          report drift, write nothing
 *   --data <path>    check a copy of the file instead of data/shows.json
 */
import { realpathSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const CHECK = args.includes("--check");
/**
 * A night that has happened is not calendar drift.
 *
 * The weekly scrape drops finished shows, so by design the file loses the
 * calendar's early rows as the season runs. Demanding them back would make the
 * check fail every Monday after the first show, which is how a real drift gets
 * ignored. `--today=YYYY-MM-DD` pins the day for the regression test.
 */
const todayArg = args.find((arg) => arg.startsWith("--today="))?.split("=")[1];
const TODAY =
  todayArg && /^\d{4}-\d{2}-\d{2}$/.test(todayArg)
    ? todayArg
    : new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(
        new Date(),
      );
const dataFlag = args.indexOf("--data");
const DATA_FILE =
  dataFlag >= 0 && args[dataFlag + 1]
    ? path.resolve(args[dataFlag + 1])
    : path.join(ROOT, "data/shows.json");

/** The poster this table was read from, and the day it was read. */
const SOURCE = {
  name: "What To Do In Lagos — Detty December ’26",
  url: "https://www.instagram.com/whattodoinlagos",
  readAt: "2026-12-05T14:03:21.655Z",
};

/**
 * One row per event the calendar announced and the site did not already track.
 *
 * Fields left out are the honest blanks: no `venue` means no organiser had
 * published one, no `ticketUrl` means none was on sale, no `priceFrom` means no
 * price was quoted — the site says so rather than guessing. The poster's
 * original billing is kept where it differs from the organiser's: the poster
 * called the Bonfire Experience "Victory", the promoter bills Victony.
 *
 * Notes are for the reader, not the scraper: a date the sources disagree on, a
 * venue still to be announced. A listing the calendar repeats on several dates
 * gets one row per date, so the calendar can show each night.
 */
const CALENDAR = [
  {
    id: "runway-racks",
    title: "Runway & Racks",
    date: "2026-12-05",
    venue: "Fired & Iced Outdoor Lounge",
    area: "Lekki Phase 1",
    ticketUrl: "https://luma.com/rpgtklz0",
    freeTicket: true,
  },
  // The calendar lists the workshop three times; each Saturday is its own row.
  {
    id: "the-kintsugi-workshop",
    title: "The Kintsugi Workshop",
    date: "2026-12-05",
    note:
      "Venue and ticket link were not published on the calendar — check with the organiser.",
  },
  {
    id: "ma-de-kuti-at-the-beach",
    title: "Mádé Kuti at the Beach",
    date: "2026-12-06",
    artists: ["Mádé Kuti"],
    venue: "Jara Beach Resort",
    area: "Eleko",
    ticketUrl: "https://tix.africa/discover/made-kuti-at-the-beach-2",
    priceFrom: 100000,
    tiers: [{"name":"Standard","price":100000},{"name":"VIP Palma","price":150000},{"name":"Table of 4","price":500000},{"name":"VIP Palma Table of 4","price":750000}],
  },
  {
    id: "africa-fashion-week-nigeria",
    title: "Africa Fashion Week Nigeria",
    date: "2026-12-07",
    note:
      "The Lagos State December calendar lists African Fashion Week at J. Randle Centre on 12–13 December; this calendar has 7 December. Confirm the date with the organiser.",
  },
  {
    id: "december-outside",
    title: "December Outside",
    date: "2026-12-10",
    note:
      "Venue and ticket link were not published on the calendar — check with the organiser.",
  },
  {
    id: "famous-pluto-live",
    title: "Famous Pluto Live",
    date: "2026-12-10",
    artists: ["Famous Pluto"],
    venue: "Casa 45 Night Club",
    ticketUrl: "https://tix.africa/discover/famous-pluto-live-in-lagos",
    priceFrom: 7500,
    tiers: [{"name":"Early Bird","price":7500},{"name":"Stage Access (Meet & Greet)","price":30000}],
  },
  {
    id: "future-fest-26-opens",
    title: "Future Fest ’26 Opens",
    date: "2026-12-11",
    venue: "The Oasis Ground, Coastal Road",
    area: "Victoria Island",
  },
  {
    id: "the-kintsugi-workshop-12-december",
    title: "The Kintsugi Workshop",
    date: "2026-12-12",
    note:
      "Venue and ticket link were not published on the calendar — check with the organiser.",
  },
  {
    id: "the-island-of-no-return",
    title: "The Island of No Return",
    date: "2026-12-12",
    note:
      "Venue and ticket link were not published on the calendar — check with the organiser.",
  },
  {
    id: "amala-palm-wine-festival",
    title: "Amala & Palm Wine Festival",
    date: "2026-12-13",
    venue: "The Stable",
    area: "Surulere",
    ticketUrl: "https://www.eventbrite.com/e/the-amala-and-palmwine-festival-20-tickets-2002313797469",
  },
  {
    id: "wodibenuah-fair",
    title: "Wodibenuah Fair",
    date: "2026-12-13",
    venue: "The Five Palm",
    area: "Oniru",
  },
  {
    id: "soycity-party",
    title: "Soycity Party",
    date: "2026-12-17",
    venue: "Praia Lagos",
    area: "Victoria Island",
    kind: "party",
  },
  {
    id: "juma-jux-live",
    title: "Juma Jux Live",
    date: "2026-12-18",
    artists: ["Juma Jux"],
    venue: "Detty December Village, Ilubirin",
    ticketUrl: "https://tix.dot360.co/org/livespot/detty-december",
    priceFrom: 50000,
  },
  {
    id: "bnxn-still-in-charge",
    title: "BNXN: Still In Charge",
    date: "2026-12-19",
    artists: ["BNXN"],
    venue: "Lekki Coliseum",
    area: "Lekki Phase 1",
  },
  {
    id: "dance-e-ko-2026",
    title: "Dance Èkó 2026",
    date: "2026-12-19",
    venue: "Orange Island",
  },
  {
    id: "fuze-festival",
    title: "FUZE Festival",
    date: "2026-12-19",
    venue: "Tafawa Balewa Square",
    area: "Lagos Island",
    ticketUrl: "https://events.stanbicibtc.com/fuze",
  },
  {
    id: "roadblock-with-heaven-sam",
    title: "Roadblock with Heaven Sam",
    date: "2026-12-19",
    venue: "Balmoral Convention Centre, Federal Palace Hotel",
    area: "Victoria Island",
    ticketUrl: "https://roadblockng.com/",
  },
  {
    id: "tropicana-homecoming",
    title: "Tropicana Homecoming",
    date: "2026-12-19",
    venue: "Voda Beach Club",
    area: "Lekki",
  },
  {
    id: "the-kintsugi-workshop-19-december",
    title: "The Kintsugi Workshop",
    date: "2026-12-19",
    note:
      "Venue and ticket link were not published on the calendar — check with the organiser.",
  },
  {
    id: "fola-cloud-9",
    title: "FOLA: Cloud 9",
    date: "2026-12-20",
    artists: ["FOLA"],
    venue: "Lekki Coliseum",
    area: "Lekki Phase 1",
  },
  {
    id: "spinall-s-e-ko-groove",
    title: "SPINALL’s Èkó Groove",
    date: "2026-12-20",
    artists: ["SPINALL"],
    venue: "J. Randle Centre",
    area: "Onikan",
  },
  {
    id: "elite-fest-2026",
    title: "Elite Fest 2026",
    date: "2026-12-21",
    venue: "Balmoral Convention Centre",
  },
  {
    id: "oxlade-plug-the-ox",
    title: "Oxlade: Plug The Ox",
    date: "2026-12-21",
    artists: ["Oxlade"],
    venue: "Lekki Coliseum",
    area: "Lekki Phase 1",
  },
  {
    id: "ruger-blownboy",
    title: "Ruger: BlownBoy",
    date: "2026-12-22",
    artists: ["Ruger"],
    venue: "Lekki Coliseum",
    area: "Lekki Phase 1",
  },
  {
    id: "afrojazz-fest",
    title: "AfroJazz Fest",
    date: "2026-12-23",
    venue: "Amore Gardens",
  },
  {
    id: "mr-p-the-og-thank-you",
    title: "Mr P: The OG Thank You",
    date: "2026-12-23",
    artists: ["Mr P"],
    venue: "Lekki Coliseum",
    area: "Lekki Phase 1",
  },
  {
    id: "pretty-girls-love-yoga",
    title: "Pretty Girls Love Yoga",
    date: "2026-12-23",
    note:
      "Venue and ticket link were not published on the calendar — check with the organiser.",
  },
  {
    id: "flytime-circle",
    title: "Flytime Circle",
    date: "2026-12-25",
    venue: "Eko Convention Centre",
    area: "Victoria Island",
  },
  {
    id: "adekunle-gold-the-showman",
    title: "Adekunle Gold: The Showman",
    date: "2026-12-26",
    artists: ["Adekunle Gold"],
    venue: "Wole Soyinka Centre for Culture and Creative Arts (National Theatre)",
    area: "Iganmu",
  },
  {
    id: "victory-bonfire-experience",
    title: "Victony: The Bonfire Experience",
    date: "2026-12-26",
    artists: ["Victony"],
    ticketUrl: "https://mainlandblockparty.com/event/island-blockparty-the-bonfire-experience",
    priceFrom: 10000,
    note:
      "Tickets are on sale, but the organiser has not announced the venue yet — check before you travel.",
  },
  {
    id: "seyi-vibez-swaguu-live",
    title: "Seyi Vibez: SWAGUU Live",
    date: "2026-12-29",
    artists: ["Seyi Vibez"],
    venue: "Tafawa Balewa Square",
    area: "Lagos Island",
    priceFrom: 15000,
  },
];

/**
 * Calendar rows the site already covers with a scraped (richer) row.
 *
 * The poster bills a show differently from the platform, or lists it on a
 * neighbouring date; matching on title alone would add a second card for the
 * same night. `id` is the row that answers for it.
 */
const ALIASES = [
  { date: "2026-12-13", poster: "ÀLÓ: Once Upon a Song", id: "alo-once-upon-a-song" },
  { date: "2026-12-17", poster: "Davido: ORIADÉ Residency", id: "davido-oriade-the-residency" },
  { date: "2026-12-18", poster: "Wizkid: Detty Fest Opening", id: "grand-opening-concert-ft-wizkid" },
  { date: "2026-12-18", poster: "YBNL Reunion with Olamide", id: "ybnl-the-reunion" },
  { date: "2026-12-20", poster: "Asake: M$NEY in Lagos", id: "asake-money-in-lagos" },
  { date: "2026-12-20", poster: "Brandy: House of R&B", id: "flytime-house-of-rnb-brandy" },
  { date: "2026-12-20", poster: "Waje: Unexpected Christmas", id: "waje-the-unexpected-christmas" },
  { date: "2026-12-21", poster: "Rhythm Unplugged", id: "coca-cola-rhythm-unplugged" },
  { date: "2026-12-21", poster: "Lauryn Hill Live", id: "lauryn-hill-ft-yg-marley-zion-marley" },
  { date: "2026-12-22", poster: "Flytime Fest", id: "flytime-fest" },
  { date: "2026-12-24", poster: "DJ Tunez Christmas Eve", id: "dj-tunez-friends-christmas-eve-special" },
  { date: "2026-12-25", poster: "Tungba Christmas", id: "tungba-christmas" },
  { date: "2026-12-27", poster: "Summer Walker & Fridayy", id: "detty-decmber-fest-ft-summer-walker-and-fridayy" },
  { date: "2026-12-28", poster: "Young Thug Live", id: "detty-december-fest-ft-young-thug" },
  { date: "2026-12-31", poster: "Crossover Into 2027", id: "crossover-into-2027-lagos-new-years-eve-celebration" },
];

/** Poster rows already past when the calendar was read, kept out of the table. */
const PASSED = ["2026-12-03 The Rave Run", "2026-12-04 The Experience 21"];

/* ------------------------------------------------------------------ shape */

/** Every field the table owns; anything else on a row is left alone. */
const DEFAULTS = {
  artists: [],
  endDate: null,
  venue: null,
  area: null,
  city: "Lagos",
  priceFrom: null,
  currency: "NGN",
  tiers: [],
  ticketUrl: null,
  note: null,
  kind: "show",
};

function desired(row) {
  const event = {
    id: row.id,
    title: row.title,
    artists: row.artists ?? DEFAULTS.artists,
    date: row.date,
    endDate: row.endDate ?? DEFAULTS.endDate,
    venue: row.venue ?? DEFAULTS.venue,
    area: row.area ?? DEFAULTS.area,
    city: DEFAULTS.city,
    priceFrom: row.priceFrom ?? DEFAULTS.priceFrom,
    currency: DEFAULTS.currency,
    tiers: row.tiers ?? DEFAULTS.tiers,
    ticketUrl: row.ticketUrl ?? DEFAULTS.ticketUrl,
    source: SOURCE.name,
    sourceUrl: SOURCE.url,
    note: row.note ?? DEFAULTS.note,
    kind: row.kind ?? DEFAULTS.kind,
  };
  if (row.freeTicket) event.freeTicket = true;
  return event;
}

const MANAGED = [
  "title",
  "artists",
  "date",
  "endDate",
  "venue",
  "area",
  "city",
  "priceFrom",
  "currency",
  "tiers",
  "ticketUrl",
  "source",
  "sourceUrl",
  "note",
  "kind",
  "freeTicket",
];

/** A field-by-field diff, so a report says what changed, not just that it did. */
function drift(existing, wanted) {
  const changes = [];
  for (const field of MANAGED) {
    const before = JSON.stringify(existing[field] ?? null);
    const after = JSON.stringify(wanted[field] ?? null);
    if (before !== after) changes.push({ field, before: existing[field] ?? null, after: wanted[field] ?? null });
  }
  return changes;
}

const show = (value) =>
  value === null || value === undefined
    ? "—"
    : typeof value === "string"
      ? value
      : JSON.stringify(value);

/* -------------------------------------------------------------------- run */

async function main() {
  const data = JSON.parse(await readFile(DATA_FILE, "utf8"));
  const events = data.events ?? [];
  const byId = new Map(events.map((event) => [event.id, event]));
  const tableIds = new Set(CALENDAR.map((row) => row.id));
  const aliasIds = new Set(ALIASES.map((row) => row.id));

  const problems = [];
  /** Over once its last night has passed. */
  const over = (row) => (row.endDate ?? row.date) < TODAY;
  const pastRows = CALENDAR.filter(over).length;

  for (const row of CALENDAR) {
    if (over(row)) continue;
    const existing = byId.get(row.id);
    if (!existing) {
      problems.push({ row, kind: "missing", changes: [] });
      continue;
    }
    if (existing.source !== SOURCE.name) {
      problems.push({ row, kind: "conflict", changes: [] });
      continue;
    }
    const changes = drift(existing, desired(row));
    if (changes.length > 0) problems.push({ row, kind: "drift", changes });
  }

  for (const alias of ALIASES) {
    if (over(alias)) continue;
    if (!byId.has(alias.id)) problems.push({ row: alias, kind: "alias-missing", changes: [] });
  }

  // A past stray is on its way out with the next refresh, so it is not a
  // problem to fix by hand.
  const strays = events.filter(
    (event) =>
      event.source === SOURCE.name &&
      !tableIds.has(event.id) &&
      !aliasIds.has(event.id) &&
      !over(event),
  );

  const summary = () => {
    console.log(
      `Calendar: ${CALENDAR.length} rows · ${ALIASES.length} covered by existing rows` +
        (pastRows > 0 ? ` · ${pastRows} already past, not checked` : ""),
    );
    if (strays.length > 0) {
      console.log(`\n${strays.length} row(s) in the file are not on this calendar table:`);
      for (const event of strays) console.log(`  ? ${event.date}  ${event.title}  (${event.id})`);
    }
    if (problems.length === 0) {
      console.log(`\n✓ data is in step with the calendar table`);
      return;
    }
    console.log(`\n${problems.length} row(s) need attention:`);
    for (const { row, kind, changes } of problems) {
      const label = `${row.date ?? ""}  ${row.title ?? row.poster}`.trim();
      if (kind === "missing") console.log(`  + ${label}  (not in the file)`);
      else if (kind === "alias-missing") console.log(`  ? ${label}  (covers ${row.id}, which is gone)`);
      else if (kind === "conflict")
        console.log(`  ! ${label}  (${row.id} belongs to ${byId.get(row.id).source})`);
      else {
        console.log(`  ~ ${label}  (${row.id})`);
        for (const change of changes) {
          console.log(`      ${change.field}: ${show(change.before)} → ${show(change.after)}`);
        }
      }
    }
  };

  if (CHECK) {
    summary();
    // The two poster rows that were already over when it was read: not imported,
    // and this line is the only record of them.
    console.log(`\nNot imported, already past: ${PASSED.join(", ")}`);
    process.exitCode = problems.length > 0 || strays.length > 0 ? 1 : 0;
  } else {
    let added = 0;
    let updated = 0;

    for (const row of CALENDAR) {
      const wanted = desired(row);
      const existing = byId.get(row.id);

      if (!existing) {
        const at = events.findIndex((event) => event.date > wanted.date);
        if (at === -1) events.push(wanted);
        else events.splice(at, 0, wanted);
        byId.set(wanted.id, wanted);
        added += 1;
        continue;
      }

      if (existing.source !== SOURCE.name) {
        throw new Error(
          `refusing to overwrite ${row.id}: it belongs to ${JSON.stringify(existing.source)}`,
        );
      }

      if (drift(existing, wanted).length === 0) continue;
      // Keep what the table does not own (a ticket link's checked status, photos).
      for (const field of MANAGED) {
        if (field === "freeTicket") continue;
        existing[field] = wanted[field];
      }
      if (wanted.freeTicket) existing.freeTicket = true;
      else delete existing.freeTicket;
      updated += 1;
    }

    if (strays.length > 0) {
      console.log(`${strays.length} row(s) carry this calendar's source but are not in the table:`);
      for (const event of strays) console.log(`  ? ${event.date}  ${event.title}  (${event.id})`);
    }

    if (added === 0 && updated === 0) {
      console.log(`Nothing to change — the calendar table already matches ${path.relative(ROOT, DATA_FILE)}.`);
    } else {
      const next = { ...data, importedAt: SOURCE.readAt, events };
      await writeFile(DATA_FILE, `${JSON.stringify(next, null, 2)}\n`, "utf8");
      console.log(`Calendar applied: ${added} added, ${updated} updated.`);
    }
    process.exitCode = problems.some((problem) => problem.kind === "conflict") ? 1 : 0;
  }
}

// Running this file applies or checks the table; importing it (the regression
// test in scripts/test-calendar-check.mjs) only reads the data above. Compare
// real paths: a checkout reached through a symlink is reported differently in
// argv than in import.meta.url.
const real = (file) => {
  try {
    return realpathSync(file);
  } catch {
    return path.resolve(file);
  }
};
const entry = process.argv[1] ? real(process.argv[1]) : "";
if (entry && entry === real(fileURLToPath(import.meta.url))) await main();

export { SOURCE, CALENDAR, ALIASES, PASSED, desired, drift, main };
