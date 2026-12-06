import { hitArea } from "../../lib/touch-target";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/json-ld";
import { FaqSection } from "../../components/faq-section";
import { LeaveBy } from "../../components/leave-by";
import { SiteFooter } from "../../components/site-footer";
import {
  airportJourney,
  airportOption,
  airportOptions,
} from "../../data/transport";
import { FARES_CHECKED } from "../../lib/site";
import { breadcrumbLd, faqLd } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Lagos airport (LOS): arrivals, transfers and traffic — Èkó Season",
  description:
    "Getting out of Murtala Muhammed airport and into Lagos: which terminal you land at, what a transfer costs, how long the roads actually take, and how much time traffic adds at each hour of the day.",
  alternates: { canonical: "/airport" },
  openGraph: {
    type: "article",
    siteName: "Èkó Season",
    url: "/airport",
    title: "Landing in Lagos: airport to city, with the traffic factored in",
    description:
      "Terminals, transfer prices, arrival windows and the honest version of how long the airport run takes.",
  },
};

/**
 * The four ways out of the terminal come from data/transport.ts — the same
 * record the FAQ answer below and its FAQPage JSON-LD read. No fare is typed on
 * this page, so the cards cannot drift from the structured data.
 */
const TRANSFERS = airportOptions;

const TRAFFIC = [
  {
    window: "05:00–06:30",
    roads: "Quiet",
    note: "The only genuinely easy run. If your flight lands here, take the app car and enjoy it.",
  },
  {
    window: "06:30–10:00",
    roads: "Heavy into the Island",
    note: "School runs and resumption. Airport to VI is at its worst, and Third Mainland Bridge is the reason.",
  },
  {
    window: "10:00–15:00",
    roads: "Moderate",
    note: "The most forgiving daytime window. Rain is what turns a moderate run into a slow one.",
  },
  {
    window: "15:00–20:00",
    roads: "Heavy out of the Island",
    note: "The mirror image of the morning: going airport-ward from Lekki or VI, this is the bad direction.",
  },
  {
    window: "20:00–05:00",
    roads: "Light, with caveats",
    note: "Roads empty out, then fill again around event nights. Late arrivals should have a car booked, not an app plan.",
  },
];

const STEPS = [
  {
    title: "Immigration and baggage",
    detail:
      "Allow 30 to 90 minutes for immigration and baggage on an international arrival. Nothing you read about the roads matters until you are through, so do not book a car for your landing time — book it for your landing time plus an hour, and tell the driver your flight number.",
  },
  {
    title: "Data before you move",
    detail:
      "Sort a SIM or an eSIM before you leave the terminal. Every transfer decision below is made in an app, and an app without data is a tourist with a map.",
  },
  {
    title: "Cash, carefully",
    detail:
      "Draw from an ATM or use an exchange desk inside the terminal. Street changers outside will quote a rate that sounds better and count it out faster than you can check. Small notes are what you will need for the first day.",
  },
  {
    title: "Decide the transfer inside, not outside",
    detail:
      "Pick one of the four options below and commit to it while you are still airside. The most expensive way to leave the airport is to walk out undecided and let three people help you at once.",
  },
  {
    title: "Confirm the car, not just the plate",
    detail:
      "Match plate, make, model and driver name to the app. A matching plate on a different car is still the wrong car. Send the trip to whoever is expecting you.",
  },
  {
    title: "Expect one more delay",
    detail:
      "The airport road itself queues, and the tolled corridor out of Lekki can back up for reasons that have nothing to do with your flight. Budget the upper end of the range and be pleased when it is not.",
  },
];

const FAQ = [
  {
    question: "How do I get from Lagos airport to Victoria Island?",
    answer:
      `Book a ride-hailing car (Bolt or inDrive) or a pre-booked transfer. Expect ${airportOption("app").cost} by app and ${airportOption("prebooked").cost} pre-booked, with ${airportJourney.prose} depending on the hour you land.`,
  },
  {
    question: "How long does it take from Lagos airport to Lekki?",
    answer:
      `The span is ${airportJourney.prose}, decided by the hour you land: pre-dawn is the fast end, and the 6:30–10:00 or 15:00–20:00 peaks sit at the slow end. Rain, December traffic and the Lekki-Epe Expressway push it to the upper bound.`,
  },
  {
    question: "Is there a train from Lagos airport?",
    answer:
      "No. The Red Line is the nearest rail option and it starts at Ikeja, not the terminal. Reaching it means a road journey first, and it runs weekdays only.",
  },
  {
    question: "Is Uber available at Lagos airport?",
    answer:
      "No. Uber stopped operating in Nigeria on 2 September 2026. Use Bolt, inDrive or LagRide, or a pre-booked car.",
  },
  {
    question: "How early should I leave for a flight from Lagos?",
    answer:
      "Work backwards from your airline's check-in deadline, add the worst-case road time for your hour, then an hour of margin. Most airlines ask for three hours on an international flight and two on a domestic one — confirm with yours.",
  },
];

const NIGHT = [
  "Tell your accommodation your flight number and expected arrival time before you fly — not after you land.",
  "If your driver asks you to cancel the app trip and pay cash, the trip stops being tracked. That is the point of the ask.",
  "Keep the name and number of where you are staying offline as well as in your phone.",
];

const section = "mt-14";
const heading = "font-display text-2xl";
const body = "mt-3 text-sm leading-relaxed text-ink/80";

export default function AirportPage() {
  return (
    <main className="bg-cream text-ink">
      <JsonLd
        data={breadcrumbLd([
          { name: "Èkó Season", path: "/" },
          { name: "Arriving", path: "/airport" },
        ])}
      />
      <JsonLd data={faqLd(FAQ)} />

      <div className="mx-auto max-w-3xl px-6 pt-8 pb-20 sm:px-10">
        <nav className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className={`relative transition hover:text-ink ${hitArea}`}>
            ← Èkó Season
          </Link>
          <Link href="/stay" className={`relative transition hover:text-ink ${hitArea}`}>
            Where to stay
          </Link>
        </nav>

        <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/practicalities" className="hover:text-ink">
            Practicalities
          </Link>
          <span className="px-2">/</span>
          Arriving
        </p>

        <header className="mt-4 border-b border-ink/10 pb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-gilt-500">
            Arriving
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            Landing in Lagos, without the argument
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">
            Murtala Muhammed (LOS) sits in Ikeja, north of the lagoon. The
            distance to the Island is not the problem — the hour you land is.
            This page is about the terminal, the transfer and the traffic that
            decides how the first day goes.
          </p>

          <div className="mt-6 rounded-2xl border border-ink/15 bg-white/60 p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-gilt-500">
              What this page can and cannot tell you
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink/75">
              Fares and journey ranges are the same figures as the guide&rsquo;s
              transport section, last checked {FARES_CHECKED}; street fares move
              with fuel, rain and demand. Terminal works and entry rules change
              — confirm them with your airline before you fly.
            </p>
          </div>
        </header>

        <section className={section}>
          <h2 className={heading}>First: which terminal</h2>
          <p className={body}>
            Lagos is one airport with separate international and domestic
            terminals, and they are not a walk apart with luggage. Your ticket
            names the terminal — believe the ticket, not the driver who offers
            to take you to a different one because it is &ldquo;closer&rdquo;.
            If you are connecting domestically, treat it as a road transfer with
            its own travel time, not as a walk through a building.
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            For a domestic connection, the honest advice is the boring one:
            leave at least three hours between an international landing and a
            domestic departure, and more if your first flight is long-haul.
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>The arrival, in order</h2>
          <ol className="mt-5 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink/15 text-[11px] tabular-nums text-muted">
                  {index + 1}
                </span>
                <div>
                  <p className="font-display text-lg leading-tight">
                    {step.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/75">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={section}>
          <h2 className={heading}>Traffic is the whole story</h2>
          <p className={body}>
            Two corridors carry almost every visitor transfer: Third Mainland
            Bridge for the Island, and the Lekki-Epe Expressway for the
            peninsula. Both run one way at peak — into the Island in the
            morning, out of it in the evening. A flight that lands at 07:00 and a
            flight that lands at 11:00 are not the same journey, even though the
            distance is identical.
          </p>

          <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-ink text-cream">
                <tr>
                  <th scope="col" className="px-4 py-3 text-[10px] font-medium uppercase tracking-[0.18em]">
                    Landing window
                  </th>
                  <th scope="col" className="px-4 py-3 text-[10px] font-medium uppercase tracking-[0.18em]">
                    Roads
                  </th>
                </tr>
              </thead>
              <tbody>
                {TRAFFIC.map((row) => (
                  <tr key={row.window} className="border-t border-ink/10 align-top">
                    <th scope="row" className="w-[7.5rem] px-4 py-3 text-xs font-medium tabular-nums">
                      {row.window}
                    </th>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-gilt-500">
                        {row.roads}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink/75">
                        {row.note}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Three things make any window worse: rain, a Friday evening, and
            December. Add time for all three rather than one. Fuel queues and
            roadworks appear without notice and are not something this guide can
            predict.
          </p>
        </section>

        <section className={section} id="leave-by">
          <h2 className={heading}>You are going to the airport. Leave by when?</h2>
          <p className={body}>
            Pick where you are starting and the hour you expect to be on the
            road. Each origin starts from the published transfer figure where
            the guide has one — Lekki and Ikeja carry a labelled estimate — and
            the window narrows inside it using the pattern above, including
            which direction the peak is running. Give it a flight time and it
            works back from the worst case to the hour you have to be in the
            car.
          </p>
          <LeaveBy />
        </section>

        <section className={section}>
          <h2 className={heading}>Four ways into town</h2>
          <div className="mt-5 space-y-4">
            {TRANSFERS.map((transfer) => (
              <article
                key={transfer.name}
                className="rounded-2xl border border-ink/10 bg-white/60 p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-display text-xl leading-tight">
                    {transfer.name}
                  </h3>
                  <p className="text-xs text-alert">{transfer.cost}</p>
                </div>
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-muted">
                  {transfer.time}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">
                  {transfer.detail}
                </p>
                <p className="mt-3 border-t border-ink/10 pt-3 text-xs leading-relaxed text-muted">
                  <span className="font-medium text-ink/70">Best for:</span>{" "}
                  {transfer.best}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className={section}>
          <h2 className={heading}>If you land at night</h2>
          <p className={body}>
            Night arrivals are easier on the road and harder on judgement. The
            app pickup point is less crowded, which is good, and the people
            offering you a car are more persistent, which is not. Have the
            transfer decided before you land, and do not let a stranger carry a
            bag you have not agreed to pay for.
          </p>
          <ul className="mt-4 space-y-3">
            {NIGHT.map((line) => (
              <li key={line} className="flex gap-3 text-sm leading-relaxed text-ink/80">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={section}>
          <h2 className={heading}>Leaving Lagos</h2>
          <p className={body}>
            The airport run is the one journey where arriving early is the whole
            strategy. Work backwards: airline cut-off, plus the upper end of the
            road time for your hour, plus an hour. A 19:00 international
            departure on a Friday is not a 16:00 taxi — it is a 15:00 taxi, and
            on a wet Friday it is earlier still.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">
            Domestic departures are quicker at the airport and slower on the
            road, because the domestic terminal sits on the same airport access
            road as everything else. Check which terminal your ticket actually
            names before you leave; turning up at the wrong one is a road
            journey, not a walk.
          </p>
        </section>

        <FaqSection items={FAQ} title="Airport questions" />

        <section className={section}>
          <h2 className={heading}>Next</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link
              href="/stay"
              className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/60 px-5 py-4 text-sm transition hover:border-ink/30"
            >
              Booking somewhere safe to sleep
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/practicalities"
              className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/60 px-5 py-4 text-sm transition hover:border-ink/30"
            >
              Money, emergencies and getting around
              <span aria-hidden>→</span>
            </Link>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            Street-level movement — danfo, BRT, the Blue Line, ride-hailing and
            what each costs — lives in{" "}
            <Link
              href="/#getting-around"
              className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              Getting around
            </Link>
            .
          </p>
        </section>
      </div>

      <div className="mt-auto pt-16">
        <SiteFooter />
      </div>
    </main>
  );
}
