# Eko-Season

A guide to Lagos: what's on this month, where to eat, and what's worth leaving
the house for.

## Weekly refresh

`scripts/refresh-all.sh` re-scrapes the shows and movie feeds, validates the data
files, then runs `scripts/check-health.mjs`. It runs Mondays at 07:00 from the
`com.ekoseason.refresh` LaunchAgent and appends to
`~/Library/Logs/ekoseason-refresh.log` (bounded at 1 MB).

The script never rewrites a data file on failure. A failing run leaves
`data/shows.json`, `data/movies.json` and `data/places.json` as they were before
it started — it only writes when a scraper produced valid, changed data. The
snapshots in `data/.snapshots/` are there so a bad run cannot be mistaken for a
successful one: if the log shows a failure, the live files are still the last
good write, not half-scrubbed output.

What "exit 1" actually means depends on which of the four steps tripped:

- **Scraper exit non-zero** — one of the feeds could not be read for this run
  (a source timed out, a page moved, a parse threw). The data files are untouched.
- **Invalid data (`validate-data.mjs` exit non-zero)** — a scraper wrote something
  malformed; the run refuses to ship it and the existing files stay in place.
- **Feed staleness (`check-health.mjs` on `STALE_DAYS`)** — the status files
  `data/show-source-status.json` / `data/movie-source-status.json` are older than
  the freshness limit. That means no successful refresh has completed recently,
  not that the public pages are blank.
- **Movie slate warning (`SLATE_WARN_DAYS`)** — the current film calendar runs out
  soon, or has already run out. If the scraper still found upcoming films, it may
  write a rewritten `data/movies.json` that still points at that expiring slate;
  if it found nothing upcoming, it exits 1 without touching the file. Either way
  the site can only show what the source pages actually list, so a stale source
  list means `/movies` is showing last month's release calendar.
- **Place re-check limit (`PLACES_MAX_AGE_DAYS`)** — a live venue has gone too long
  without a human confirmation date. Places have no scraper, so this is the only
  signal that one may have closed or moved; it does not change the listing on the
  page, it only flags the entry.

A Monday run that exits 1 because of the movie slate does **not** empty or rewrite
the shows feed. The shows data is still whatever the last successful scrape wrote.
What changes for a visitor is narrower than the exit code suggests:

- `/shows` keeps its current listings until a fresh scrape succeeds.
- `/movies` is the part that can look stale: the file may have been rewritten to a
  slate that still ends on 16 December 2026, or left untouched if nothing upcoming
  was found. In either case the page is showing the last confirmed release calendar,
  not a current one, and the footer data stamp says when that feed was last checked.
- The footer data stamp on each listing page still says when that feed was last
  checked; a stale movies feed is surfaced there, not hidden by a successful exit
  code.

In short: a failing Monday run is a signal to look at the log and the source list,
not an automatic rewrite of the public data. The site degrades by showing the last
known-good listings, and only the movies page can become visibly stale when the
film source list has not been advanced to the next month.

## Show sources

`data/show-sources.json` lists the pages the show scraper reads. Add an entry and
the next run picks it up; no code change. Every entry has a `name`, a `kind` and a
`url`.

- `listing` — reads a listing page for its event links, then reads each event page
  for its schema.org Event data. The older name is `follow`; both do the same
  thing. Use it for a platform that publishes Event data on the event page only.
- `jsonld` — the default, used for any other kind: reads one page that already
  publishes schema.org Event data.
- `detty` — the Detty December festival: its schema.org list, then its ticket pages
  for prices.
- `eventbrite` — a Lagos Eventbrite listing, plus the data stored in the page.

A `listing` source adds two fields to its URL:

- `linkPattern` — a pattern (a regular expression, case ignored) that every event
  link contains, for example `"/event/"`. A link that does not match is ignored.
  With no pattern, the scraper looks for `/event/` or a long `/events/…` slug.
- `maxEvents` — the most event pages to read in one run, which caps the run time
  (default 60).

Two optional fields narrow a mixed feed. `keepIf` is a word pattern matched
against the title and the organiser description, and `titleAliases` maps a
platform billing onto a title we already list, so one night stays one card.

A source must publish a Lagos-only list, or schema.org address data we can filter
on, because the reader labels every row Lagos. A platform that blocks a server
request waits in `$pending` with the reason instead of being added.

## Report form mail

`/report` posts to `/api/report`. With `RESEND_API_KEY` set, the route mails the
report to `REPORT_EMAIL` (default `isiaqadedayo@outlook.com`) as plain text, with
the reader's address as reply-to when they gave one. It also writes
the corrections store, under the same reference the mail carries. Without a key
the route writes the store only, as before. Set `REPORT_FROM` once a sending
domain is verified.

**The store.** With `DATABASE_URL` set (Neon calls it that; Vercel's integration
calls it `POSTGRES_URL`), corrections live in a Postgres table, so a report
survives a deploy. The table is made on first use; there is no migration step.
Without the variable the store is `data/corrections.json`, which is what dev, the
tests and a laptop use. `npm run corrections` loads `.env.local` and speaks to
the same database, so `list` and `resolve` work against the deployed records.

Mail is still the primary record: the route mails first and writes second. If
the write fails and a mail went out, the form still reports success, because the
report was delivered.

The local file needs a writable `data/` directory. On Vercel the serverless file
system is not shared between instances and does not survive a deploy, which is
why the database is the store there. Resolving a place correction still edits
`data/places.json` on the machine that runs the command, so that change needs a
commit like any other data edit.


### Checking that alerts actually appear

macOS can swallow `osascript` notifications (permissions, Focus, Do Not Disturb),
and a blocked alert looks exactly like a quiet week. Fire one on purpose:

```sh
scripts/refresh-all.sh --test-alert
```

It calls the same `notify()` the scheduler uses, writes the `ALERT:` line to the
log, runs no scraper and changes no data, then exits 1 so anything watching the
exit code still sees a failed job. `REFRESH_NO_ALERT=1 scripts/refresh-all.sh
--test-alert` exercises the log-only path without a notification.
