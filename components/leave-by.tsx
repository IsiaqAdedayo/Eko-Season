"use client";

import Link from "next/link";
import { useState } from "react";
import {
  LEADS,
  ORIGINS,
  estimateFor,
  formatClock,
  formatMinutes,
  minutesFromTime,
  planFor,
  type LeadId,
  type OriginId,
} from "../lib/leave-by";

const PRESETS = ["05:30", "08:00", "13:00", "18:30", "22:00"];

/**
 * Which modelled origin a place's area belongs to. Only the areas the widget
 * actually covers return an id — Ikoyi, Yaba or the Islands are not in it, so
 * those pages get no card rather than a figure for the wrong neighbourhood.
 */
export function originForArea(area: string): OriginId | null {
  if (area === "Victoria Island") return "vi";
  if (area === "Ikeja") return "ikeja";
  if (area.startsWith("Lekki")) return "lekki";
  if (["Oniru", "Eleko", "Chevron Drive", "Sangotedo"].includes(area)) {
    return "lekki";
  }
  return null;
}

/** The widget as it sits inside a place page: headed, and preset to that area. */
export function AirportRun({ area }: { area: string }) {
  const origin = originForArea(area);
  if (!origin) return null;

  return (
    <section id="leave-by" className="mt-12 border-t border-ink/10 pt-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="font-display text-2xl">
          Leaving for the airport from {area}?
        </h2>
        <Link
          href="/airport#leave-by"
          className="text-[11px] uppercase tracking-[0.2em] text-muted transition hover:text-ink"
        >
          The airport run →
        </Link>
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/75">
        The airport is at Ikeja, on the far side of the lagoon from here. Set the
        hour you will be on the road, or your flight time, and it gives the hour
        to leave — with the worst case built in.
      </p>
      <LeaveBy defaultOrigin={origin} />
    </section>
  );
}

export function LeaveBy({
  defaultOrigin = "vi",
  defaultTime = "18:30",
}: {
  defaultOrigin?: OriginId;
  defaultTime?: string;
}) {
  const [origin, setOrigin] = useState<OriginId>(defaultOrigin);
  const [time, setTime] = useState(defaultTime);
  const [flight, setFlight] = useState("");
  const [lead, setLead] = useState<LeadId>("international");

  const leadMinutes = LEADS.find((item) => item.id === lead)?.minutes ?? 180;
  const flightMinutes = minutesFromTime(flight);
  const plan =
    flightMinutes != null ? planFor(origin, flightMinutes, leadMinutes) : null;
  // With a flight time the hour on the road is derived, so the plan's own
  // estimate is what the card shows; otherwise it follows the hour you set.
  const estimate = plan
    ? plan.estimate
    : estimateFor(origin, minutesFromTime(time) ?? 12 * 60);
  const [low, high] = estimate.realistic;
  const arriving = estimate.origin.direction === "island-in";

  return (
    <div className="mt-6 rounded-3xl border border-ink/10 bg-white/60 p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <fieldset>
            <legend className="text-[11px] uppercase tracking-[0.18em] text-muted">
              Where you are starting
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {ORIGINS.map((item) => {
                const active = item.id === origin;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setOrigin(item.id)}
                    className={`rounded-2xl border px-3 py-2.5 text-left text-xs leading-tight transition ${
                      active
                        ? "border-transparent bg-ink text-cream"
                        : "border-ink/15 text-ink/75 hover:border-ink/40"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {!plan && (
            <div className="mt-5">
              <label
                htmlFor="leave-by-time"
                className="text-[11px] uppercase tracking-[0.18em] text-muted"
              >
                Time on the road (Lagos time)
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="leave-by-time"
                  type="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  className="rounded-full border border-ink/15 bg-cream px-4 py-2 text-sm tabular-nums outline-none transition focus:border-ink/40"
                />
                <span className="text-[11px] text-muted">WAT</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTime(preset)}
                    aria-pressed={time === preset}
                    className={`rounded-full border px-3 py-1 text-[11px] tabular-nums transition ${
                      time === preset
                        ? "border-ink bg-ink text-cream"
                        : "border-ink/15 text-ink/70 hover:border-ink/40"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!arriving && (
            <div className="mt-5">
              <label
                htmlFor="leave-by-flight"
                className="text-[11px] uppercase tracking-[0.18em] text-muted"
              >
                Flight time (optional)
              </label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="leave-by-flight"
                  type="time"
                  value={flight}
                  onChange={(event) => setFlight(event.target.value)}
                  className="rounded-full border border-ink/15 bg-cream px-4 py-2 text-sm tabular-nums outline-none transition focus:border-ink/40"
                />
                {flight && (
                  <button
                    type="button"
                    onClick={() => setFlight("")}
                    className="text-[11px] text-muted underline decoration-ink/25 underline-offset-2 hover:text-ink"
                  >
                    clear
                  </button>
                )}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Set it and the window becomes a clock time: flight, minus the
                airline&rsquo;s lead, minus the worst case.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {LEADS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLead(item.id)}
                    aria-pressed={lead === item.id}
                    className={`rounded-full border px-3 py-1 text-[11px] transition ${
                      lead === item.id
                        ? "border-ink bg-ink text-cream"
                        : "border-ink/15 text-ink/70 hover:border-ink/40"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div aria-live="polite" className="rounded-2xl bg-ink p-5 text-cream">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className="text-[10px] uppercase tracking-[0.2em] text-cream/55">
              {estimate.origin.route}
            </p>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                estimate.band === "peak"
                  ? "border-gold/50 text-gilt-300"
                  : "border-cream/25 text-cream/70"
              }`}
            >
              {estimate.bandLabel}
            </span>
          </div>

          {plan ? (
            <>
              <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-cream/55">
                Leave by
              </p>
              <p className="mt-1 font-display text-4xl leading-none tabular-nums sm:text-5xl">
                {formatClock(plan.leaveByMinutes)}
              </p>
              {plan.dayOffset === -1 && (
                <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-gilt-300">
                  the day before
                </p>
              )}
              <p className="mt-2 text-[11px] leading-relaxed text-cream/70">
                {formatMinutes(plan.lead)} at the airport before the flight,{" "}
                {formatMinutes(plan.worst)} on the road at worst —{" "}
                {formatMinutes(plan.total)} in total.
              </p>

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-cream/15 pt-3">
                <p className="text-xs text-cream/70">The window you are planning against</p>
                <p className="text-sm font-medium tabular-nums text-cream/90">
                  {formatMinutes(low)}–{formatMinutes(high)}
                </p>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <p className="text-xs text-cream/70">Worst case</p>
                <p className="text-sm font-medium tabular-nums text-gilt-300">
                  {formatMinutes(estimate.worst)}
                </p>
              </div>
            </>
          ) : (
            <>
              <p className="mt-4 font-display text-3xl leading-none tabular-nums sm:text-4xl">
                {formatMinutes(low)}–{formatMinutes(high)}
              </p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-cream/55">
                Realistic window
              </p>
              <p
                className={`mt-2 text-[10px] leading-relaxed ${
                  estimate.basis.kind === "estimate" ? "text-gilt-300/75" : "text-cream/55"
                }`}
              >
                {estimate.basis.text}
              </p>

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-cream/15 pt-3">
                <p className="text-xs text-cream/70">Worst case</p>
                <p className="text-sm font-medium tabular-nums text-gilt-300">
                  {formatMinutes(estimate.worst)}
                </p>
              </div>
            </>
          )}

          {estimate.afterLanding && (
            <div className="mt-2 flex items-baseline justify-between gap-3">
              <p className="text-xs text-cream/70">Plus immigration and bags</p>
              <p className="text-sm font-medium tabular-nums text-cream/90">
                {formatMinutes(estimate.afterLanding[0])}–
                {formatMinutes(estimate.afterLanding[1])}
              </p>
            </div>
          )}

          <p className="mt-4 text-xs leading-relaxed text-cream/70">
            {estimate.note} {estimate.origin.variable}
          </p>
        </div>
      </div>

      <p className="mt-5 border-t border-ink/10 pt-3 text-[11px] leading-relaxed text-muted">
        An estimate, not a live traffic feed. Each origin starts from the
        published transfer figure where the guide has one; Lekki and Ikeja are
        labelled estimates because it does not. The window narrows inside that
        range using the traffic pattern above — including which way the peak is
        running. Add a flight time and the widget works back from the worst case
        plus the airline&rsquo;s check-in lead, so the answer is the hour to be in
        the car, not a range to interpret.
      </p>
    </div>
  );
}
