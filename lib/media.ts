import credits from "../data/photo-credits.json";
import captions from "../data/photo-captions.json";

type Credit = {
  author: string;
  license: string;
  licenseUrl?: string;
  page: string;
  title?: string;
  venue?: boolean;
  alt?: string;
  /** Where the photo came from, when it is not Wikimedia Commons. */
  source?: string;
};

/**
 * Local asset path, Unsplash delivery URL, or fully resolved remote URL.
 * Bare "photo-..." ids are Unsplash; anything else is passed through untouched.
 */
export const imageUrl = (id: string, width = 900, height?: number) =>
  id.startsWith("http") || id.startsWith("/")
    ? id
    : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80${height ? `&h=${height}` : ""}`;

/** Widths the Unsplash delivery URL can serve; enough for cards and heroes. */
export const IMAGE_WIDTHS = [480, 720, 960, 1440];

/**
 * The only thumbnail widths Wikimedia's thumb service will serve. It answers
 * 400 for anything outside this set — it does not resample to order — so a
 * small picture has to snap to a bucket rather than ask for what it wants.
 */
const COMMONS_WIDTHS = [120, 330, 500, 960, 1280, 1920];

/**
 * A small square-ish picture for places that need one: a 320px request against
 * a Commons URL used to be ignored and the original 1920px JPEG came back for
 * a 56px circle. Unsplash crops to order, so it gets a square of that size; a
 * Commons thumb path has its `1920px-` segment rewritten to the smallest
 * bucket that still covers the request (its aspect ratio is kept, and the
 * caller crops). Anything else (a local file) is returned untouched.
 */
export function thumbUrl(id: string, width: number): string {
  // Unsplash can crop to order, so ask for a square: a width-only request
  // returns a 16:9 strip, and a circle that is 208 device px tall would be
  // upscaled from 117.
  if (id.startsWith("photo-")) return imageUrl(id, width, width);
  const commons = /^(.*\/thumb\/.+\/)\d+px-(.+)$/.exec(id);
  if (!commons) return imageUrl(id, width);
  const [, prefix, file] = commons;
  const bucket =
    COMMONS_WIDTHS.find((candidate) => candidate >= width) ??
    COMMONS_WIDTHS[COMMONS_WIDTHS.length - 1];
  return `${prefix}${bucket}px-${file}`;
}

/**
 * A srcSet only where the URL supports arbitrary widths. A self-hosted file or
 * a fixed Commons thumbnail is returned without one, rather than asking for
 * sizes it does not have.
 */
export function imageSrcSet(
  id: string,
  widths: number[] = IMAGE_WIDTHS,
): string | undefined {
  if (!id.startsWith("photo-")) return undefined;
  return widths.map((width) => `${imageUrl(id, width)} ${width}w`).join(", ");
}

/** Attribution for the few Commons photos used in the galleries. */
export const photoCredit = (src: string): Credit | null =>
  (credits as Record<string, Credit>)[src] ?? null;

/** Return the gallery images that are actual venue shots (not illustrative stock). */
export const venuePhotos = (gallery: string[]) =>
  gallery.filter((src) => (credits as Record<string, Credit>)[src]?.venue).slice(0, 2);

/** Descriptive alt text for a gallery source, preferring credits then the caption file. */
export const galleryAltText = (src: string): string | undefined =>
  (credits as Record<string, Credit>)[src]?.alt ?? (captions as Record<string, string>)[src];

/** Fallback alt text for a place gallery image that has no curated caption yet. */
export const placeFallbackAlt = (placeName: string, placeCategory: string, placeArea: string, src: string) =>
  galleryAltText(src) ?? `${placeName} — ${placeCategory} in ${placeArea}`;

/** Fallback alt text for a show gallery image that has no curated caption yet. */
export const showFallbackAlt = (showTitle: string, src: string) =>
  galleryAltText(src) ?? `${showTitle} — more from the show`;

export type { Credit };

/**
 * Curated movie entry shape. This is separate from the scraped MovieEvent shape.
 */
export type CuratedMovieEntry = {
  id: string;
  title: string;
  playFrom: string;
  playThrough: string | null;
  where: string;
  sourceName: string;
  sourceUrl: string;
  note: string;
  cover: string | null;
  coverAlt: string | null;
  coverCredit?: string | null;
  coverCreditUrl?: string | null;
};

/**
 * Shared cover logic.
 *
 * A cover is honest only when it does not imply a poster that is not there.
 *
 * Cover rule. A real cover is added only when all three checks pass:
 * 1) the URL returns a real image — a direct fetch gives a usable image, not an
 *    HTML page;
 * 2) the image is attributable — the source page is a real cinema, distributor,
 *    studio, or credited press gallery;
 * 3) the card credit matches the source — the card's sourceName/sourceUrl and any
 *    cover credit point to that same source.
 *
 * Rule state today: ON for five curated entries with verified TMDB posters.
 * Entries without a verified cover use a local general cinema illustration,
 * with the alt text "Illustration only — not the film’s poster."
 */
function movieCoverCore(movie: { cover?: string | null; coverAlt?: string | null }) {
  const cover = movie.cover ?? null;
  const alt = movie.coverAlt ?? null;

  if (cover) return { src: cover, alt: alt ?? "Movie cover" };

  return {
    src: "/images/movies-fallback.svg",
    alt: "Illustration only — not the film’s poster",
  };
}

/** Curated list cover — fail closed. No source-page fallback. */
export function movieCover(movie: Pick<CuratedMovieEntry, "cover" | "coverAlt">) {
  return movieCoverCore(movie);
}

/** Scraped slate cover — same honest rule, used on the MovieEvent cards. */
export function movieEventCover(movie: Pick<import("../lib/movies").MovieEvent, "cover" | "coverAlt">) {
  return movieCoverCore(movie);
}

