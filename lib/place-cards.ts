import type { Place } from "./place";

/**
 * The fields a card actually draws.
 *
 * A Place record carries a lot the grid never shows — address, provenance
 * dates, night schedules, source URLs, the rest of the gallery. Passing whole
 * records to a client component means all of that is serialised into the RSC
 * payload and shipped to the browser, so the page pays for data it cannot
 * display. This is the projection; the full record stays on the server and is
 * what the detail routes read.
 *
 * `gallery` is trimmed to the lead photograph, which is the only one a card
 * renders, and keeps its name so a Place is still assignable where a card is
 * built on the server.
 */
export type CardPlace = Pick<
  Place,
  | "id"
  | "name"
  | "category"
  | "area"
  | "tagline"
  | "note"
  | "price"
  | "gallery"
  | "illustrativePhoto"
  | "imageNote"
>;

export function toCardPlace(place: Place): CardPlace {
  return {
    id: place.id,
    name: place.name,
    category: place.category,
    area: place.area,
    tagline: place.tagline,
    note: place.note,
    price: place.price,
    gallery: place.gallery.slice(0, 1),
    illustrativePhoto: place.illustrativePhoto,
    imageNote: place.imageNote,
  };
}

export const toCardPlaces = (places: Place[]): CardPlace[] =>
  places.map(toCardPlace);
