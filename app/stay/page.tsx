import { hitArea } from "../../lib/touch-target";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/json-ld";
import { FaqSection } from "../../components/faq-section";
import { SiteFooter } from "../../components/site-footer";
import { breadcrumbLd, faqLd } from "../../lib/seo";

export const metadata: Metadata = {
  title: "Where to stay in Lagos: hotel, shortlet and Airbnb booking checks — Èkó Season",
  description:
    "A booking checklist for Lagos hotels, serviced apartments and Airbnbs: what to confirm before you pay, the scams that work on visitors, what to check on arrival, and which corridor to stay in for the week you have planned.",
  alternates: { canonical: "/stay" },
  openGraph: {
    type: "article",
    siteName: "Èkó Season",
    url: "/stay",
    title: "Booking somewhere to sleep in Lagos, without getting burned",
    description:
      "Twelve checks before you pay, the red flags that repeat, and what to do if the room is not the room.",
  },
};

/**
 * The specific checks that follow already cover how to verify each booking
 * type, so these cards say only what is different about each one: what it buys
 * you, and how it fails.
 */
const KINDS = [
  {
    name: "Hotel",
    good: "Front desk, staff on site, a published address, and someone to complain to at 2am.",
    hard: "Rates move with demand, and the cheapest rate is often non-refundable. The photos may also be of a different room class.",
  },
  {
    name: "Serviced apartment / shortlet",
    good: "Space, a kitchen, and a building rather than a corridor. The default for a group or a week-long stay.",
    hard: "Often run by an individual agent rather than a company, which is exactly where deposit scams live. The address may be real while the listing is not.",
  },
  {
    name: "Airbnb and platform lets",
    good: "Payment held by the platform, reviews tied to real stays, and a dispute process that does not depend on the host answering.",
    hard: "Hosts will sometimes ask you to move off-platform to save the fee. That is the moment the protection disappears.",
  },
];

const CHECKS = [
  {
    title: "Get the address onto a map before you pay",
    detail:
      "\u201cLekki\u201d is a corridor, not an address. Ask for the building name, street and nearest landmark, then look at the pin. If the host will not give a street until payment, that is a decision, not an oversight.",
  },
  {
    title: "Reverse-image the photos",
    detail:
      "Save three listing photos and search them. Stock interiors, renders, or the same photos on three different listings in two cities are all common. Real listings have odd angles and a bathroom mirror.",
  },
  {
    title: "Ask for a live video walkthrough",
    detail:
      "A two-minute call through the actual unit, showing the door, the lock, the bathroom and the view. It is hard to fake live and easy to refuse if the unit does not exist.",
  },
  {
    title: "Pay through the platform or a company account",
    detail:
      "A request to send a deposit to a personal account, \u201cto avoid the platform fee\u201d, is the single most reliable scam signal in Lagos shortlets. A legitimate operator can take a card or a transfer to a business account and give you a receipt with the company name on it.",
  },
  {
    title: "Check who you are dealing with",
    detail:
      "A company name, a registered business number where one exists, a phone number that answers, and an address you can visit. An Instagram page with a WhatsApp link and no other footprint is not a booking channel, it is a lead.",
  },
  {
    title: "Read the cancellation and damage terms",
    detail:
      "Screenshot them at the moment of booking. \u201cDeposit non-refundable\u201d can be reasonable; \u201cdeposit non-refundable and balance due before viewing\u201d is not an agreement you want.",
  },
  {
    title: "Ask what the price includes",
    detail:
      "Service charge, VAT, cleaning, generator fuel, security levy. A nightly rate that doubles at checkout is not a cheaper option, it is a later argument.",
  },
  {
    title: "Confirm power and water in writing",
    detail:
      "Ask directly: grid power plus generator or inverter, and how many hours; borehole or tanker water; does the air conditioning run on the generator? In a bad week this is the difference between a good stay and a refund request.",
  },
  {
    title: "Ask about the gate",
    detail:
      "Estate security, gate closing time, whether a driver can come to the door, and whether there is parking. A place that is lovely at noon can be a problem at midnight if the gate is locked and the street is unlit.",
  },
  {
    title: "Do not send your passport early",
    detail:
      "Send the identity document at check-in, to the hotel or platform that needs it, and redact anything not required. A deposit conversation does not need a photograph of your passport.",
  },
  {
    title: "Get check-in time and key handover in writing",
    detail:
      "Who meets you, at what time, and what happens if your flight is late. \u201cSomeone will be around\u201d is how an arrival turns into an hour on the pavement with luggage.",
  },
  {
    title: "Treat a bargain as a question",
    detail:
      "If a unit is far below everything comparable in the same street, either something is wrong with it or it is not available. Ask why. A real answer is fine; a rushed one is an answer too.",
  },
];

const RED_FLAGS = [
  "Payment to a personal account, or a request to move the chat off the platform.",
  "No street address until a deposit is paid.",
  "Photos that appear on other listings, or are renders rather than rooms.",
  "A price well below the going rate for that street, with pressure to decide today.",
  "A \u201csecured booking\u201d fee charged before any viewing, call or written agreement.",
  "A refusal to do a live video walkthrough, or a video that conveniently fails every time.",
  "The agent's number changes between messages, or the name on the account does not match the name on the listing.",
  "A deposit \u201creceipt\u201d that is a screenshot of a bank transfer rather than a document with a company name.",
];

const AREAS = [
  {
    name: "Victoria Island and Ikoyi",
    id: "lagos-island",
    line: "Closest to the business district, the restaurants and the Island's evening scene. Best if your week is meetings plus dinners.",
    traffic: "Quick to the Island, slow to the mainland at peak. The airport run is a Third Mainland Bridge crossing.",
  },
  {
    name: "Lekki Phase 1 and Oniru",
    id: "lekki",
    line: "The holiday default: shortlets, beaches, malls and most of the nightlife within a short ride.",
    traffic: "Everything is on the Lekki-Epe Expressway, including everybody else. The airport run is long at any hour and longer on a Friday.",
  },
  {
    name: "Ikeja and Maryland",
    id: "mainland",
    line: "Closest to the airport, with the cheapest hotels and the rail line into the city. Best for an early flight or a short stopover.",
    traffic: "Easy to the airport, and a bridge away from the Island. If your plan is beaches every day, you have chosen the wrong side.",
  },
  {
    name: "Yaba and Surulere",
    id: "mainland",
    line: "Student Lagos, bukas, cinemas and the Blue Line. The most interesting food for the least money.",
    traffic: "Good rail links, heavy road traffic, and a longer ride to the beaches.",
  },
];

const ON_ARRIVAL = [
  "Compare the room to the photos before you unpack. If it is a different unit, say so while you are still holding your bags.",
  "Test the door lock and the window latch yourself. Ask for a second key only if you need one, and count who has the other.",
  "Find the fire exit and the stairs. In a serviced apartment this is usually at the end of the corridor and unlit.",
  "Run the taps and the shower, and check the air conditioning and the internet while someone is still on site.",
  "Photograph anything already broken. It is the difference between a damage charge and an argument you win.",
  "Get a receipt for anything you pay on arrival, including a damage deposit.",
  "Save the night contact offline, and tell someone outside Lagos where you are staying and how to reach you.",
];

const PROBLEMS = [
  {
    when: "The unit is not the one you booked",
    then: "Do not unpack. Message through the platform (so the record exists), photograph what you were given, and ask for the booked unit or a refund in writing before you agree to anything else.",
  },
  {
    when: "The host disappears after payment",
    then: "Report it to the platform the same day if you paid through one. If you paid by card, ask your bank about a chargeback. If you transferred to a business account, you have a paper trail — keep it and take it to the police.",
  },
  {
    when: "You need a police report",
    then: "Go to a divisional station in person, ask for the report reference before you leave, and keep the copy. Hotels and platforms will ask for it, and so will a bank.",
  },
  {
    when: "The room is unsafe",
    then: "Leave first, argue second. Move to a hotel with a front desk for the night even if it costs more, then pursue the refund from somewhere with a door that locks.",
  },
];

const FAQ = [
  {
    question: "How do I avoid a shortlet scam in Lagos?",
    answer:
      "Pay through the platform or a registered company account, never a personal account. Get the building name and street before paying, ask for a live video walkthrough of the actual unit, and keep every message in writing.",
  },
  {
    question: "Should I book a hotel or an Airbnb in Lagos?",
    answer:
      "A hotel gives you a front desk and staff on site; an Airbnb or shortlet gives you space and a kitchen. For a first visit or a late arrival, the hotel is the lower-risk choice. For a group staying a week, a serviced apartment usually wins — provided you verify the operator before paying.",
  },
  {
    question: "Which area of Lagos should I stay in?",
    answer:
      "Stay where your days are. The airport is in Ikeja, the beaches are on the Lekki peninsula, and the Island sits between them — so whichever you choose, one leg of most days is on a bridge or the Lekki-Epe Expressway. Pick the leg you would rather lose.",
  },
  {
    question: "What should I check when I arrive at a Lagos shortlet?",
    answer:
      "That the unit matches the listing, that the door and window locks work, that power and water behave as promised, and where the fire exit is. Photograph any existing damage before you unpack and get a receipt for anything you pay on arrival.",
  },
  {
    question: "Is it safe to pay a deposit by bank transfer?",
    answer:
      "Only to a business account whose name matches the company you are dealing with, and only with a written booking confirmation and cancellation terms. A transfer to an individual's account with no contract gives you very little to recover if the unit does not exist.",
  },
];

const section = "mt-14";
const heading = "font-display text-2xl";
const body = "mt-3 text-sm leading-relaxed text-ink/80";

export default function StayPage() {
  return (
    <main className="bg-cream text-ink">
      <JsonLd
        data={breadcrumbLd([
          { name: "Èkó Season", path: "/" },
          { name: "Where to stay", path: "/stay" },
        ])}
      />
      <JsonLd data={faqLd(FAQ)} />

      <div className="mx-auto max-w-3xl px-6 pt-8 pb-20 sm:px-10">
        <nav className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className={`relative transition hover:text-ink ${hitArea}`}>
            ← Èkó Season
          </Link>
          <Link href="/airport" className={`relative transition hover:text-ink ${hitArea}`}>
            Arriving
          </Link>
        </nav>

        <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/practicalities" className="hover:text-ink">
            Practicalities
          </Link>
          <span className="px-2">/</span>
          Where to stay
        </p>

        <header className="mt-4 border-b border-ink/10 pb-8">
          <p className="text-xs uppercase tracking-[0.3em] text-gilt-500">
            Where to stay
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            A room you can actually check into
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">
            Lagos accommodation is not hard to find; it is hard to verify from
            another country. These are the checks we would run before sending
            money to a hotel, a shortlet agent or a host — and the first ten
            minutes after you arrive.
          </p>

          <div className="mt-6 rounded-2xl border border-ink/15 bg-white/60 p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-gilt-500">
              No listings, no bookings, no commission
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink/75">
              We are not a booking site and we do not vet properties. Nothing
              here is an endorsement of a hotel, a host or an agent, and we take
              no payment from any of them. The booking contract is between you
              and whoever you pay.
            </p>
          </div>
        </header>

        <section className={section}>
          <h2 className={heading}>Three kinds of booking, three failure modes</h2>
          <div className="mt-5 space-y-4">
            {KINDS.map((kind) => (
              <article
                key={kind.name}
                className="rounded-2xl border border-ink/10 bg-white/60 p-5"
              >
                <h3 className="font-display text-xl leading-tight">{kind.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/80">
                  {kind.good}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
                    What goes wrong:{" "}
                  </span>
                  {kind.hard}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className={section} id="checklist">
          <h2 className={heading}>Twelve checks before you pay</h2>
          <p className={body}>
            None of these is exotic. All of them are skipped by someone who ends
            up writing a thread about a deposit they never saw again.
          </p>
          <ol className="mt-5 space-y-5">
            {CHECKS.map((check, index) => (
              <li key={check.title} className="flex gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ink/15 text-[11px] tabular-nums text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-medium leading-snug">{check.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink/75">
                    {check.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={section}>
          <h2 className={heading}>Red flags, in the order they appear</h2>
          <div className="mt-4 rounded-2xl bg-ink p-6 text-cream">
            <ul className="space-y-3">
              {RED_FLAGS.map((flag) => (
                <li key={flag} className="flex gap-3 text-sm leading-relaxed text-cream/90">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            One flag is a question. Two is a no. Scarcity pressure — &ldquo;three
            other people are asking&rdquo; — is a sales technique, not
            information.
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>Where to stay, by the week you have planned</h2>
          <p className={body}>
            The right area is the one that keeps you out of the worst traffic for
            the thing you came to do. Every corridor below is a real trade: none
            of them is both close to the beaches and close to the airport.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {AREAS.map((area) => (
              <Link
                key={area.name}
                href={`/places/area/${area.id}`}
                className="group flex flex-col rounded-2xl border border-ink/10 bg-white/60 p-5 transition hover:border-ink/30"
              >
                <p className="font-display text-lg leading-tight transition group-hover:text-alert">
                  {area.name}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">
                  {area.line}
                </p>
                <p className="mt-3 border-t border-ink/10 pt-3 text-[11px] leading-relaxed text-muted">
                  <span className="font-medium text-ink/70">Traffic: </span>
                  {area.traffic}
                </p>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Distances and routes are covered on the{" "}
            <Link
              href="/airport"
              className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              airport page
            </Link>{" "}
            and in{" "}
            <Link
              href="/#getting-around"
              className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              Getting around
            </Link>
            .
          </p>
        </section>

        <section className={section}>
          <h2 className={heading}>The first ten minutes in the room</h2>
          <ul className="mt-4 space-y-3">
            {ON_ARRIVAL.map((line) => (
              <li key={line} className="flex gap-3 text-sm leading-relaxed text-ink/80">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={section}>
          <h2 className={heading}>If it goes wrong</h2>
          <dl className="mt-4 divide-y divide-ink/10">
            {PROBLEMS.map((item) => (
              <div key={item.when} className="py-4">
                <dt className="font-medium">{item.when}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink/75">
                  {item.then}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Nothing here is legal advice, and the process in a dispute is set by
            the platform, your bank or the police — not by this page.
          </p>
        </section>

        <FaqSection items={FAQ} title="Booking questions" />

        <section className={section}>
          <h2 className={heading}>Next</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Link
              href="/airport"
              className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/60 px-5 py-4 text-sm transition hover:border-ink/30"
            >
              Landing, transfers and traffic
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/practicalities"
              className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/60 px-5 py-4 text-sm transition hover:border-ink/30"
            >
              Money, emergencies and holidays
              <span aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-auto pt-16">
        <SiteFooter />
      </div>
    </main>
  );
}
