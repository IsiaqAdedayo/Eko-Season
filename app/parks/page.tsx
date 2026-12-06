import { hitArea } from "../../lib/touch-target";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/json-ld";
import { SiteFooter } from "../../components/site-footer";
import {
  CROSS_BORDER_OPERATORS,
  CROSS_BORDER_SOURCES,
  PARKS_CHECKED,
  PARKS_SYSTEM_SOURCE,
  busParks,
  crossings,
} from "../../data/parks";
import { formatChecked, SOCIAL_IMAGE } from "../../lib/site";
import { breadcrumbLd } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Bus parks: leaving Lagos by road — Èkó Season",
  description:
    "Which Lagos motor park to use for the east, the south-south, the south-west or Abuja — and how the road to Cotonou, Lomé and Accra works, border by border.",
  alternates: { canonical: "/parks" },
  openGraph: {
    type: "article",
    siteName: "Èkó Season",
    url: "/parks",
    title: "Leaving Lagos by road",
    description:
      "The intercity parks, which direction each serves, and the three borders between Lagos and Accra.",
    images: [
      { url: SOCIAL_IMAGE, width: 1200, height: 630, alt: "Leaving Lagos by road" },
    ],
  },
};

const section = "mt-14";
const heading = "font-display text-2xl";
const body = "mt-3 text-sm leading-relaxed text-ink/80";
const subBody = "mt-3 text-sm leading-relaxed text-ink/80";

const CHECKLIST = [
  "Buy at the counter, not from someone who approaches you in the yard. A ticket with the operator's name and the departure point on it is the thing you are paying for.",
  "Confirm whether the bus goes where you think: a Cotonou service and a Seme-border service are different trips, and the difference shows up at the border.",
  "Note the plate or the bus number and photograph the ticket. Buses are swapped, and the argument is easier with a picture.",
  "Get a luggage tag and count the bags. Parcels ride on these buses, so the hold is busy and things look alike.",
  "Leave in daylight if you can. Departures after dark are where the roadside negotiation happens, and where a delay costs you the whole night.",
  "Keep your passport on you across a border. It does not go into a bag in the hold, and it does not go to anyone who offers to walk it through.",
];

export default function ParksPage() {
  return (
    <main className="bg-cream text-ink">
      <JsonLd
        data={breadcrumbLd([
          { name: "Èkó Season", path: "/" },
          { name: "Bus parks", path: "/parks" },
        ])}
      />

      <div className="mx-auto max-w-3xl px-6 pt-8 pb-20 sm:px-10">
        <nav className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/practicalities" className={`relative transition hover:text-ink ${hitArea}`}>
            ← Practicalities
          </Link>
          <Link href="/airport" className={`relative transition hover:text-ink ${hitArea}`}>
            Arriving instead
          </Link>
        </nav>

        <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-muted">
          Getting out
        </p>

        <header className="mt-4 border-b border-ink/10 pb-8">
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            Leaving Lagos by road
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">
            Lagos has no central bus station. It has parks, dozens of them,
            clustered by direction — and the direction is the only thing worth
            knowing before you set out. This page maps the ones worth naming,
            then the borders between here and Accra.
          </p>
        </header>

        <section className={section}>
          <h2 className={heading}>Why there is no single terminal</h2>
          <p className={body}>
            A World Bank-hosted assessment of Lagos terminals counted{" "}
            <strong>145 bus parks across 39 areas</strong> of the city — thirteen
            in Oshodi, twelve each in Ikorodu and Ajah, eight in Mile 2, eight in
            Jibowu, six in Ojota, six in Iyana-Ipaja. Most are owned or served by
            individual operators rather than the state, and none of them is
            officially assigned to a route.
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Source:{" "}
            <a
              href={PARKS_SYSTEM_SOURCE.url}
              className="underline decoration-ink/25 underline-offset-2 hover:text-ink"
            >
              {PARKS_SYSTEM_SOURCE.label}
            </a>
            . The practical consequence: any park can have a bus to anywhere on
            a given day, so treat the table below as the usual pattern, not a
            timetable.
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>The parks worth naming</h2>
          <div className="mt-5 space-y-4">
            {busParks.map((park) => (
              <article
                key={park.id}
                className="rounded-2xl border border-ink/10 bg-white/60 p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-xl leading-tight">
                    {park.name}
                  </h3>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-muted">
                    {park.area}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">
                  {park.serves}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  {park.note}
                </p>
                <p className="mt-3 text-[10px] leading-relaxed text-muted">
                  {park.sources.map((source, index) => (
                    <span key={source.url}>
                      {index > 0 && " · "}
                      <a
                        href={source.url}
                        className="underline decoration-ink/20 underline-offset-2 hover:text-ink"
                      >
                        {source.label}
                      </a>
                    </span>
                  ))}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-5 text-[11px] leading-relaxed text-muted">
            What stays out, and why: Ojodu Berger’s coach routes to Ibadan and
            Abeokuta appear in one travel-listing site only, so they are not named
            in its row until a second source confirms them.
          </p>
        </section>

        <section className={section} id="borders">
          <h2 className={heading}>Crossing into another country</h2>
          <p className={body}>
            The coastal road to Cotonou, Lomé and Accra is one highway with three
            borders on it. Coaches run the whole route; shared cars and minibuses
            run it a border at a time, which is slower and often the only option
            late in the day.
          </p>

          <ul className="mt-5 space-y-4">
            {crossings.map((crossing) => (
              <li
                key={crossing.id}
                className="rounded-2xl border border-ink/10 bg-white/50 p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="font-display text-lg leading-tight">
                    {crossing.name}
                  </p>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-gilt-500">
                    {crossing.between}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">
                  {crossing.note}
                </p>
                <p className="mt-2 text-[10px] text-muted">
                  {crossing.sources.map((source, index) => (
                    <span key={source.url}>
                      {index > 0 && " · "}
                      <a
                        href={source.url}
                        className="underline decoration-ink/20 underline-offset-2 hover:text-ink"
                      >
                        {source.label}
                      </a>
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>

            <p className="mt-5 text-sm leading-relaxed text-ink/80">
            Operators that advertise the coastal routes, from Jibowu or Mile 2:{" "}
            {CROSS_BORDER_OPERATORS.join(", ")}. Schedules and whether a given
            company still runs the route change more often than any page can
            track, so call the terminal before you travel.
          </p>

          <p className="mt-3 text-sm leading-relaxed text-ink/80">
            Documents: a passport for every crossing. Nigerians do not need a
            visa for a short visit to Benin, and driving your own car adds a
            licence, an International Driving Permit, ECOWAS Brown Card insurance
            and customs papers. Use the official immigration counters — the
            &ldquo;shortcut&rdquo; stamp offered at the roadside is the one thing
            at a border that is reliably a bad idea.
          </p>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">
            Operator lists and the documents checklist:{" "}
            {CROSS_BORDER_SOURCES.map((source, index) => (
              <span key={source.url}>
                {index > 0 && " · "}
                <a
                  href={source.url}
                  className="underline decoration-ink/20 underline-offset-2 hover:text-ink"
                >
                  {source.label}
                </a>
              </span>
            ))}
            . Check visa and document rules with the relevant mission before you
            travel; they change, and this is a travel guide, not a consulate.
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>What this page will not tell you</h2>
          <p className={body}>
            Fares and departure times, on purpose. Published intercity fares for
            the same route differ by a factor of three between sources, because
            they move with fuel, the naira and the season. A number printed here
            would be stale before the page was a month old, and this guide would
            rather send you to a counter than to a wrong figure.
          </p>
          <p className={subBody}>
            Ask the operator for the fare and the departure point when you book,
            and treat any list — including this one — as a starting point rather
            than a register. Parks are not officially assigned to routes.
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>Before you pay</h2>
          <ol className="mt-4 space-y-3">
            {CHECKLIST.map((item, index) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink/80">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink/15 text-[11px] tabular-nums text-muted">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-14 border-t border-ink/10 pt-6">
          <p className="text-[11px] leading-relaxed text-muted">
            Park rows read against their sources on{" "}
            {formatChecked(PARKS_CHECKED)}. They are secondary sources — travel
            guides and operator pages, not a government register, because no such
            register is published. If a park has moved or a route has changed,
            the{" "}
            <Link
              href="/report"
              className="underline decoration-ink/30 underline-offset-2 hover:text-ink"
            >
              correction form
            </Link>{" "}
            is the fastest way to fix it.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink/75">
            Flying out instead?{" "}
            <Link
              href="/airport"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              The airport page
            </Link>{" "}
            covers terminals, transfers and the traffic that decides whether you
            make your flight.
          </p>
        </div>
      </div>

      <div className="mt-auto pt-16">
        <SiteFooter />
      </div>
    </main>
  );
}

