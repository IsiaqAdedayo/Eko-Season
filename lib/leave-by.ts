/**
 * The airport run, modelled from what the guide already publishes.
 *
 * Two things decide the window: which side of the lagoon you start on, and
 * which way the peak is flowing. The traffic table on /airport says the morning
 * peak is heavy INTO the Island (06:30–10:00) and the evening peak is heavy OUT
 * of it (15:00–20:00) — so VI → airport at 18:00 is the bad direction, and
 * airport → VI at the same hour is the good one. The old version of this file
 * ignored direction, which is why three origins returned the same number.
 *
 * Ranges: where the guide publishes a transfer figure it is used verbatim, and
 * the published ceiling is never exceeded. Where it publishes nothing — the
 * Lekki-Epe expressway leg, Ikeja's access road — the figure is an estimate and
 * the card says so on its face.
 */

export type OriginId = "airport" | "vi" | "lekki" | "ikeja";
export type Band = "quiet" | "moderate" | "peak";

/** Which way the trip runs across the lagoon. */
export type Direction = "island-out" | "island-in" | "local";

export type Basis = {
  kind: "published" | "estimate";
  /** Printed in the card, so the number never arrives without its warrant. */
  text: string;
};

export type Origin = {
  id: OriginId;
  label: string;
  /** What the widget is actually measuring, in the reader's terms. */
  route: string;
  /** The corridor that decides the trip. */
  variable: string;
  direction: Direction;
  /** Add this after landing, before the road even starts. */
  afterLanding?: [number, number];
};

export const ORIGINS: Origin[] = [
  {
    id: "vi",
    label: "Victoria Island",
    route: "VI → the airport",
    variable:
      "Leaving the Island in the morning is with the lighter flow; at 18:00 it is the exodus.",
    direction: "island-out",
  },
  {
    id: "lekki",
    label: "Lekki",
    route: "Lekki → the airport",
    variable:
      "Everything funnels onto the Lekki-Epe Expressway first, then joins the bridge queue.",
    direction: "island-out",
  },
  {
    id: "ikeja",
    label: "Ikeja",
    route: "Ikeja → the airport",
    variable:
      "The airport is in Ikeja; the access road is the variable, and no bridge is involved.",
    direction: "local",
  },
  {
    id: "airport",
    label: "The airport",
    route: "Airport → VI or Lekki",
    variable:
      "Both ends of that run share the same bottleneck, and the peak runs toward you in the morning.",
    direction: "island-in",
    afterLanding: [30, 90],
  },
];

type Envelope = {
  /** Fastest the guide is willing to claim, in minutes. */
  floor: number;
  /** The published upper bound on the worst day. */
  ceiling: number;
  basis: Basis;
};

const PUBLISHED_OUT: Basis = {
  kind: "published",
  text: "Published range: 45 min–2 hr 30, the airport transfer in data/transport.ts.",
};

const ENVELOPE: Record<OriginId, Envelope> = {
  vi: { floor: 45, ceiling: 150, basis: PUBLISHED_OUT },
  airport: {
    floor: 45,
    ceiling: 150,
    basis: {
      kind: "published",
      text: "Published range, reversed: 45 min–2 hr 30, the same airport transfer in data/transport.ts.",
    },
  },
  lekki: {
    floor: 60,
    ceiling: 150,
    basis: {
      kind: "estimate",
      text: "Estimate: the published 45 min–2 hr 30 range plus the Lekki-Epe Expressway leg before the bridge. The ceiling stays the published one.",
    },
  },
  ikeja: {
    floor: 20,
    ceiling: 45,
    basis: {
      kind: "estimate",
      text: "Estimate: Ikeja shares the terminal's district, so this is the access road only — no bridge, and no published figure to quote.",
    },
  },
};

const BAND_COPY: Record<Band, { label: string; note: string }> = {
  quiet: {
    label: "Quiet roads",
    note: "This is the window where the run behaves. The risk is a crash or roadworks, not volume.",
  },
  moderate: {
    label: "Moderate",
    note: "Busy but moving. Rain turns this into a peak day, so add time if it is raining.",
  },
  peak: {
    label: "Peak",
    note: "The peak is running the same way you are. This is where the two-hour version of the trip comes from.",
  },
};

const MORNING_PEAK: [number, number] = [6 * 60 + 30, 10 * 60];
const EVENING_PEAK: [number, number] = [15 * 60, 20 * 60];

const within = (minuteOfDay: number, [from, to]: [number, number]) =>
  minuteOfDay >= from && minuteOfDay < to;

/** Minutes since midnight, Lagos time (WAT, UTC+1, no daylight saving). */
export function minutesFromTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/**
 * The band for a given hour, in the direction of travel.
 *
 * Island-out: the evening peak is yours to fight, the morning one is not.
 * Island-in: the reverse. Local: neither peak is a crossing, so it is the same
 * road at a different volume.
 */
export function bandFor(
  minuteOfDay: number,
  direction: Direction = "island-out",
): Band {
  const morning = within(minuteOfDay, MORNING_PEAK);
  const evening = within(minuteOfDay, EVENING_PEAK);
  // The table's quiet window is 20:00 through 06:30, not "the small hours".
  const quiet = minuteOfDay >= 20 * 60 || minuteOfDay < 6 * 60 + 30;

  if (direction === "island-out") {
    if (evening) return "peak";
    if (morning) return "moderate";
    return quiet ? "quiet" : "moderate";
  }

  if (direction === "island-in") {
    if (morning) return "peak";
    if (evening) return "moderate";
    return quiet ? "quiet" : "moderate";
  }

  return quiet ? "quiet" : "moderate";
}

export type Estimate = {
  origin: Origin;
  band: Band;
  bandLabel: string;
  note: string;
  /** Where the range comes from, printed with the number. */
  basis: Basis;
  /** The band the reader should plan around. */
  realistic: [number, number];
  /** The number to plan a flight around. Never below the published ceiling. */
  worst: number;
  afterLanding: [number, number] | null;
};

const TIGHTEN: Record<Band, { low: number; high: number; worst: number }> = {
  // Fractions of the origin's envelope, chosen so peak keeps the ceiling.
  quiet: { low: 0, high: 0.28, worst: 0.62 },
  moderate: { low: 0.16, high: 0.5, worst: 0.8 },
  peak: { low: 0.55, high: 1, worst: 1 },
};

function round5(minutes: number) {
  return Math.max(5, Math.round(minutes / 5) * 5);
}

export function estimateFor(originId: OriginId, minuteOfDay: number): Estimate {
  const origin = ORIGINS.find((item) => item.id === originId) ?? ORIGINS[0];
  const envelope = ENVELOPE[origin.id];
  const band = bandFor(minuteOfDay, origin.direction);
  const shape = TIGHTEN[band];
  const span = envelope.ceiling - envelope.floor;

  const low = round5(envelope.floor + span * shape.low);
  const high = round5(envelope.floor + span * shape.high);
  const worst = round5(envelope.floor + span * shape.worst);

  return {
    origin,
    band,
    bandLabel: BAND_COPY[band].label,
    note: BAND_COPY[band].note,
    basis: envelope.basis,
    realistic: [low, Math.max(low + 10, high)],
    worst: Math.max(worst, high),
    afterLanding: origin.afterLanding ?? null,
  };
}

/**
 * Airline lead times, as the guide already states them on the FAQ: three hours
 * for an international flight, two for a domestic one. The reader picks which;
 * the widget does not guess from anything.
 */
export type LeadId = "international" | "domestic";

export const LEADS: { id: LeadId; label: string; minutes: number }[] = [
  { id: "international", label: "International · 3 hr", minutes: 180 },
  { id: "domestic", label: "Domestic · 2 hr", minutes: 120 },
];

export type ClockPlan = {
  origin: Origin;
  /** Minutes since midnight of the day you leave; 0–1439. */
  leaveByMinutes: number;
  /** -1 when the answer belongs to the previous day. */
  dayOffset: 0 | -1;
  /** The band the road will be in at that hour. */
  band: Band;
  /** Road time planned for: the worst case, never the optimistic end. */
  worst: number;
  /** Time at the airport before the flight. */
  lead: number;
  total: number;
  basis: Basis;
  /** The estimate at the hour you actually leave — the card's source of truth. */
  estimate: Estimate;
};

const wrapDay = (minutes: number) => ((minutes % 1440) + 1440) % 1440;

/**
 * Turn a flight time into the hour you have to be in the car.
 *
 * Flight − lead time − the worst case for that origin. The band is read at the
 * hour you actually leave, so a 05:00 departure is planned against quiet roads
 * even though the flight is at 09:00. Returns null for an arrival (the airport
 * origin), where there is no flight to leave for.
 */
export function planFor(
  originId: OriginId,
  flightMinutes: number,
  lead: number,
): ClockPlan | null {
  const origin = ORIGINS.find((item) => item.id === originId) ?? ORIGINS[0];
  if (origin.direction === "island-in") return null;

  const envelope = ENVELOPE[origin.id];

  // First pass assumes the published ceiling; the second uses the worst case
  // for the hour that produces, so the band and the departure agree.
  let leaveBy = flightMinutes - lead - envelope.ceiling;
  let estimate = estimateFor(origin.id, wrapDay(leaveBy));
  leaveBy = flightMinutes - lead - estimate.worst;
  estimate = estimateFor(origin.id, wrapDay(leaveBy));

  return {
    origin,
    leaveByMinutes: wrapDay(leaveBy),
    dayOffset: leaveBy < 0 ? -1 : 0,
    band: estimate.band,
    worst: estimate.worst,
    lead,
    total: estimate.worst + lead,
    basis: estimate.basis,
    estimate,
  };
}

/** 335 → "05:35". */
export function formatClock(total: number): string {
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** 150 → "2 hr 30", 45 → "45 min". */
export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;
  return `${hours} hr ${minutes}`;
}
