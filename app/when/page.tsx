import { hitArea } from "../../lib/touch-target";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/json-ld";
import { SiteFooter } from "../../components/site-footer";
import { holidaysFor, type Holiday } from "../../data/holidays";
import {
  BAND_LABELS,
  CLIMATE,
  climateMonths,
  monthName,
  rainBand,
  rainLine,
  tempLine,
  wettestMonth,
  driestMonth,
} from "../../lib/climate";
import { longDate, todayInLagos } from "../../lib/schedule";
import { seasonWindow } from "../../lib/season";
import { breadcrumbLd } from "../../lib/seo";
import { showEvents } from "../../lib/shows";
import { imageUrl } from "../../lib/media";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "When to come to Lagos, month by month — Èkó Season",
  description:
    "Lagos month by month: average high and low, how much rain falls and on how many days, the public holidays, and when the shows calendar fills up.",
  alternates: { canonical: "/when" },
  openGraph: {
    type: "article",
    siteName: "Èkó Season",
    url: "/when",
    title: "When to come to Lagos, month by month",
    description:
      "Weather norms for every month, the public holidays, and the month the city actually fills up.",
    images: [
      {
        url: imageUrl(
          "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Tarkwa_Bay_Beach_Front.jpg/1920px-Tarkwa_Bay_Beach_Front.jpg",
          1200,
          630,
        ),
        width: 1200,
        height: 630,
        alt: "Lagos, month by month",
      },
    ],
  },
};

const section = "mt-14";
const heading = "font-display text-2xl";
const body = "mt-3 text-sm leading-relaxed text-ink/80";

const bandTone: Record<string, string> = {
  dry: "border-ember/40 text-alert",
  mixed: "border-ink/20 text-muted",
  wet: "border-ink/30 text-ink/70",
};

export default function WhenPage() {
  const today = todayInLagos();
  const thisMonth = Number(today.slice(5, 7));
  const year = Number(today.slice(0, 4));

  const window = seasonWindow(showEvents, today);

  const listingsByMonth = new Map<number, number>();
  for (const event of showEvents) {
    const month = Number(event.date.slice(5, 7));
    listingsByMonth.set(month, (listingsByMonth.get(month) ?? 0) + 1);
  }
  const decemberListings = listingsByMonth.get(12) ?? 0;
  const totalListings = showEvents.length;

  const holidays = [year, year + 1].flatMap((value) => holidaysFor(value));
  const holidaysByMonth = new Map<number, Holiday[]>();
  for (const holiday of holidays) {
    const month = Number(holiday.date.slice(5, 7));
    const list = holidaysByMonth.get(month) ?? [];
    list.push(holiday);
    holidaysByMonth.set(month, list);
  }

  const december = climateMonths.find((entry) => entry.month === 12)!;

  return (
    <main className="bg-cream text-ink">
      <JsonLd
        data={breadcrumbLd([
          { name: "Èkó Season", path: "/" },
          { name: "When to come", path: "/when" },
        ])}
      />

      <div className="mx-auto max-w-3xl px-6 pt-8 pb-20 sm:px-10">
        <nav className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className={`relative transition hover:text-ink ${hitArea}`}>
            ← Èkó Season
          </Link>
          <Link href="/weather" className={`relative transition hover:text-ink ${hitArea}`}>
            This week&rsquo;s forecast
          </Link>
        </nav>

        <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-muted">
          Planning
        </p>

        <header className="mt-4 border-b border-ink/10 pb-8">
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            When to come to Lagos
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">
            The guide is named for a season, so this is the page that has to
            answer the question: which month? What the weather usually does,
            what the calendar is doing, what closes, and which months are dry
            enough to plan around.
          </p>
        </header>

        <section className={section}>
          <h2 className={heading}>The season, as it stands</h2>
          <p className={body}>
            {window.label} is the window the shows calendar covers right now:{" "}
            {totalListings} listings, from {longDate(window.start)} to{" "}
            {longDate(window.end)}. It moves with the data — a scrape in another
            month moves the window with it — so treat it as the diary, not a
            rule about when Lagos is worth visiting.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink/75">
            {decemberListings} of those {totalListings} listings fall in December
            alone. That concentration is the honest version of the &ldquo;season&rdquo;
            in the name, and the reason the month cards below are not just about
            weather.{" "}
            <Link
              href="/shows"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              See what is on
            </Link>
            .
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>Twelve months, averaged</h2>
          <p className={body}>
            Average high and low, rain and the number of days it falls on,
            averaged over {CLIMATE.period} at {CLIMATE.location.name}. Averages
            smooth out the years that broke the pattern, so read them as what a
            month usually does rather than what it will do.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {climateMonths.map((entry) => {
              const band = rainBand(entry);
              // A card names a month, not a year, so the same holiday in the
              // current and the next calendar collapses to one name.
              const monthHolidays = [
                ...new Set(
                  (holidaysByMonth.get(entry.month) ?? []).map(
                    (holiday) => holiday.name,
                  ),
                ),
              ];
              const listings = listingsByMonth.get(entry.month) ?? 0;

              return (
                <article
                  key={entry.month}
                  className={`rounded-2xl border p-4 ${
                    entry.month === thisMonth
                      ? "border-ink/40 bg-white/80"
                      : "border-ink/10 bg-white/50"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl leading-none">
                      {monthName(entry.month)}
                      {entry.month === thisMonth && (
                        <span className="ml-2 align-middle text-[10px] uppercase tracking-[0.14em] text-muted">
                          now
                        </span>
                      )}
                    </h3>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${bandTone[band]}`}
                    >
                      {BAND_LABELS[band]}
                    </span>
                  </div>

                  <p className="mt-3 text-sm tabular-nums text-ink/85">
                    {tempLine(entry)}{" "}
                    <span className="text-[11px] text-muted">avg high / low</span>
                  </p>
                  <p className="mt-1 text-sm tabular-nums text-ink/85">
                    {rainLine(entry)}
                  </p>

                  {monthHolidays.length > 0 && (
                    <p className="mt-2 text-[11px] leading-relaxed text-alert">
                      {monthHolidays.join(" · ")}
                    </p>
                  )}
                  {listings > 0 && (
                    <p className="mt-1 text-[11px] text-muted">
                      {listings} {listings === 1 ? "listing" : "listings"} on the
                      current calendar
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            Dry, mixed and wet are this guide&rsquo;s own bands, not a
            meteorological classification: under 60 mm a month reads as dry,
            over 150 mm as wet. A wet day here is 1 mm or more, which is the
            point rain starts to change a plan.
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>December, specifically</h2>
          <p className={body}>
            December is the month people mean when they say Lagos has a season.
            It is not the pleasant-weather month — it is one of the two driest
            ({rainLine(december)} on average) and reliably hot
            ({tempLine(december)}), which is exactly why the diary fills:
            nothing in the sky is going to cancel the night.
          </p>
          <p className={body}>
            What that does to the practical side: transfers run at the top of
            their range, which the{" "}
            <Link
              href="/airport"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              airport page
            </Link>{" "}
            prices in and the traffic table explains, and somewhere to sleep
            stops being a detail. The{" "}
            <Link
              href="/stay"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              stay checklist
            </Link>{" "}
            is written for the version of that month where demand is high and
            the listing is not what it says.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink/75">
            If you want the city without the crowd, the guide&rsquo;s own numbers
            point at {monthName(driestMonth.month)}: {rainLine(driestMonth)} and{" "}
            {listingsByMonth.get(driestMonth.month) ?? 0} listings on the current
            calendar, against December&rsquo;s {decemberListings}. The same dry
            sky, without the queue. At the other end,{" "}
            {monthName(wettestMonth.month)} is the wettest at{" "}
            {rainLine(wettestMonth)}: green, quiet, and worth an indoor backup
            for the afternoon.
          </p>
        </section>

        <section className={section} id="holidays">
          <h2 className={heading}>Public holidays</h2>
          <p className={body}>
            Fixed dates and Easter are calculated for any year, which is why this
            list runs past the current one. Eid al-Fitr, Eid al-Adha and Mawlid
            follow the lunar calendar and are added when the federal government
            announces them, so their absence here is not an absence from the
            year.{" "}
            <Link
              href="/practicalities#holidays"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              What holidays do to opening hours
            </Link>
            .
          </p>

          <ul className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
            {holidays.map((holiday) => (
              <li
                key={holiday.date}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3"
              >
                <span className="font-display text-lg leading-tight">
                  {holiday.name}
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-gilt-500">
                  {longDate(holiday.date)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={section}>
          <h2 className={heading}>How this page is worked out</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/80">
            <li>
              <span className="font-medium">Weather:</span> monthly normals from
              the Open-Meteo historical archive (ERA5 reanalysis, CC BY 4.0),
              averaged over {CLIMATE.period} at {CLIMATE.location.name} (
              {CLIMATE.location.lat.toFixed(2)},{" "}
              {CLIMATE.location.lon.toFixed(2)}), generated{" "}
              {longDate(CLIMATE.generatedAt)}. It is a norm, not a forecast —{" "}
              <Link
                href="/weather"
                className="underline decoration-ember underline-offset-2 hover:decoration-ink"
              >
                the next seven days
              </Link>{" "}
              are on their own page, fetched live.
            </li>
            <li>
              <span className="font-medium">Listings:</span> counted from the
              same shows file every listing page reads, so this page cannot
              drift from what is actually on.
            </li>
            <li>
              <span className="font-medium">Holidays:</span> from the federal
              calendar&rsquo;s fixed dates plus the computed Easter; announced
              dates are added by hand.
            </li>
          </ul>
        </section>

        <div className="mt-14 border-t border-ink/10 pt-6">
          <p className="text-sm leading-relaxed text-ink/75">
            Coming for a specific night?{" "}
            <Link
              href="/tonight"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              Tonight
            </Link>{" "}
            is the short view, and{" "}
            <Link
              href="/practicalities"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              practicalities
            </Link>{" "}
            covers money, rides and emergencies once you are here.
          </p>
        </div>
      </div>

      <div className="mt-auto pt-16">
        <SiteFooter />
      </div>
    </main>
  );
}
