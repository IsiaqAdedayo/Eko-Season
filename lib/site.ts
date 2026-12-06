import { imageUrl } from "./media";

type NavLink = { href: string; label: string };

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_BASE_URL ?? "https://eko-season.vercel.app"
).replace(/\/$/, "");

/**
 * Last-resort social image for pages that already prefer a real guide photo
 * in their own metadata but may need a fallback when none is available: the
 * /shows, /activities, /tonight and /places listing pages use it as the tail
 * of their own image preference chain, never as the primary card.
 *
 * The actual shared-link card for a page that has its own route is that route
 * (app/places/[id]/opengraph-image.tsx, app/movies/opengraph-image.tsx); the
 * site-wide card for the rest is app/opengraph-image.tsx. Both are dynamic and
 * derive the card URL from the request Host header, so the shared card only
 * carries the real origin once the build is served from the real domain.
 */
export const SOCIAL_IMAGE = imageUrl(
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/The-elegushi-beach-lagos.jpg/1920px-The-elegushi-beach-lagos.jpg",
  1200,
  630,
);

/** Primary navigation links in the header and footer. */
export const NAV_LINKS: NavLink[] = [
  { href: "/places", label: "Places" },
  { href: "/activities", label: "Activities" },
  { href: "/shows", label: "Shows" },
  { href: "/movies", label: "Movies" },
  { href: "/weather", label: "Weather" },
  { href: "/practicalities", label: "Practicalities" },
  { href: "/airport", label: "Arriving" },
  { href: "/stay", label: "Stay" },
  { href: "/sources", label: "Sources" },
];

/**
 * Area links shown in the footer. Only corridors with a real page belong here:
 * /places/area/[area] is generated from the three corridor ids in lib/areas.ts,
 * so a link to Victoria Island or Ikoyi as its own page would 404. Those
 * neighbourhoods are covered inside the Lagos Island corridor.
 */
export const AREA_LINKS: NavLink[] = [
  { href: "/places/area/lekki", label: "Lekki" },
  { href: "/places/area/lagos-island", label: "Lagos Island" },
  { href: "/places/area/mainland", label: "Mainland" },
];

/** Format an ISO date string (YYYY-MM-DD) as "16 November 2026". */
export function formatChecked(date: string | null | undefined): string {
  if (!date) return "—";
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return date;
  return new Date(year, month - 1, day)
    .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** Where a reader's correction should land. Set at deploy time once the
 * inbox is verified — absent or empty means the link is shown but the report
 * route is deliberately missing until a destination exists. */
export const REPORT_EMAIL =
  process.env.REPORT_EMAIL ?? "isiaqadedayo@outlook.com";

/** Human name used in the site's Organization structured data. */
export const SITE_NAME = "Èkó Season";

/** Fare timetable checked from the Lagos Transport Network PDF. */
export const FARES_CHECKED = "16 November 2026";
