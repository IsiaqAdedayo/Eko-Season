import showsData from "../data/shows.json";
import sourceStatus from "../data/show-source-status.json";

export type Tier = {
  name: string;
  price: number;
  soldOut?: boolean;
};

export type ShowEvent = {
  id: string;
  title: string;
  artists?: string[];
  date: string;
  endDate: string | null;
  /**
   * Null when no organiser has published one. The city is not a venue, so it
   * is never written here as a placeholder.
   */
  venue: string | null;
  area: string | null;
  city: string;
  priceFrom: number | null;
  currency: string;
  tiers: Tier[];
  ticketUrl: string | null;
  /** Set by the refresh job: "dead" means the link no longer loads. */
  ticketStatus?: "ok" | "dead";
  source: string;
  sourceUrl: string;
  note: string | null;
  /** Scraped classification: "party" covers raves, club nights, day parties. */
  kind?: "show" | "party";
  /** The platform's own tags, kept so the party decision is auditable. */
  tags?: string[];
  /**
   * Clock time the organiser published, in Lagos time ("22:00"). Absent when
   * the source published a date with no time, which is common — never filled
   * from another night.
   */
  startTime?: string | null;
  endTime?: string | null;
  /** What the ticket page says about buying, in the platform's own word. */
  availability?: "on_sale" | "limited" | "sold_out";
  /** The place card this venue is, when we cover it. */
  /**
   * A free ticket is listed for this event.
   *
   * Eventbrite's free-events feed proves a free tier exists, not that entry is
   * free, so this is kept apart from priceFrom and never rendered as "Free
   * entry".
   */
  freeTicket?: boolean;
  description?: string;
  leadImage?: string;
  photos?: string[];
  tickets?: ShowTicket[];
};

export type ShowTicket = {
  id: string;
  label: string;
  url: string;
};

export const showEvents = showsData.events as ShowEvent[];
export const showsUpdatedAt = showsData.updatedAt;

/**
 * When the Detty December calendar was imported by hand.
 *
 * Kept apart from `updatedAt`, which only the scraper moves. A manual import
 * must not make the page claim the ticket feeds were read that day, and the
 * staleness check must keep measuring the feeds rather than the import.
 */
export const showsImportedAt =
  (showsData as { importedAt?: string }).importedAt ?? null;

/** What the last shows scrape found, per source. Written by scripts/scrape-shows.mjs. */
export type ShowSourceHealth = {
  name: string;
  ok: boolean;
  events: number;
  error: string | null;
};

const status = sourceStatus as { sources?: ShowSourceHealth[] };

export const showSourceHealth = status.sources ?? [];

export const getShow = (id: string) =>
  showEvents.find((event) => event.id === id);
export const naira = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

export const shortDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

export const dateRange = (event: ShowEvent) =>
  event.endDate && event.endDate !== event.date
    ? `${shortDate(event.date)} – ${shortDate(event.endDate)}`
    : shortDate(event.date);

export const isParty = (event: ShowEvent) => event.kind === "party";

/**
 * The published clock time, as one line. A start alone is not a range, and an
 * absent time says nothing rather than "all night".
 */
export const timeLabel = (event: Pick<ShowEvent, "startTime" | "endTime">) => {
  if (!event.startTime) return null;
  return event.endTime && event.endTime !== event.startTime
    ? `${event.startTime} – ${event.endTime}`
    : event.startTime;
};

const AVAILABILITY: Record<string, string> = {
  on_sale: "On sale",
  limited: "Limited tickets",
  sold_out: "Sold out",
};

/** The ticket page's own word for buying, or nothing when it said nothing. */
export const availabilityLabel = (event: Pick<ShowEvent, "availability">) =>
  event.availability ? (AVAILABILITY[event.availability] ?? null) : null;

/** Comparison key for the duplicate guard. */
export const titleKey = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * A venue only counts when the organiser named one.
 *
 * Older rows carried "Lagos" in the venue field for a show with no address,
 * which read as if the show were happening at "Lagos". A null venue is the
 * honest state; this file is the only place that turns it into words, so every
 * card, header and calendar entry says the same thing.
 */
const VENUE_PLACEHOLDERS = new Set([
  "lagos",
  "lagos state",
  "lagos, nigeria",
  "tbc",
  "tba",
]);

export const venueName = (event: Pick<ShowEvent, "venue">) => {
  const venue = event.venue?.trim();
  if (!venue || VENUE_PLACEHOLDERS.has(venue.toLowerCase())) return null;
  return venue;
};

export const VENUE_TBA = "Venue to be announced";

/** The venue, or the honest stand-in when no organiser has published one. */
export const venueLabel = (event: ShowEvent) => venueName(event) ?? VENUE_TBA;

/**
 * Venue and area as one line, each part only when it is known.
 *
 * A known venue with no published area is not a missing location — it is a
 * venue named and a side of town not stated, so it never reads "Location to be
 * confirmed".
 */
export const whereLabel = (event: ShowEvent) => {
  const venue = venueName(event);
  if (!venue) return VENUE_TBA;
  return [venue, event.area].filter(Boolean).join(", ");
};

/**
 * The budget hint, and only for a price the source actually published.
 *
 * "Low budget" is a number, not a vibe: ₦10,000 a head, which is what the cheap
 * end of a Lagos night out costs. Free is not a badge — `priceLabel` already
 * says a free ticket is listed — and an unpublished price is never guessed.
 */
const LOW_BUDGET_LIMIT = 10_000;

export const priceBadge = (event: ShowEvent) =>
  event.priceFrom != null &&
  event.priceFrom > 0 &&
  event.priceFrom <= LOW_BUDGET_LIMIT
    ? `Under ${naira(LOW_BUDGET_LIMIT)}`
    : null;

/**
 * One price line for cards, so no page invents its own wording.
 *
 * "Price not published" is a claim about the organiser, and a working ticket
 * link contradicts it: the price may sit behind a currency switch, be split
 * into tiers, or be quoted only at checkout. Where a ticket link is live, the
 * line points at it instead of denying it. Only a row with no price and no
 * ticket link says the price was not published.
 */
export const priceLabel = (event: ShowEvent) => {
  if (event.priceFrom != null) {
    return event.priceFrom === 0
      ? "Free ticket"
      : `From ${naira(event.priceFrom)}`;
  }
  if (event.freeTicket) return "Free ticket listed";
  if (event.ticketUrl && event.ticketStatus !== "dead") {
    return "See the ticket page for price";
  }
  return "Price not published";
};
