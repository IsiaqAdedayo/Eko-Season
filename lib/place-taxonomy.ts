/**
 * The parts of the place model a browser needs: the category and area
 * vocabulary, and the rule that matches a place to an area.
 *
 * Deliberately free of data. `lib/place.ts` imports all of data/places.json, so
 * anything a client component imports from it lands in the browser bundle — a
 * filter chip list was pulling in every address, note and gallery in the guide.
 * The words and the matching rule live here; the records stay on the server and
 * arrive as props.
 */

export const CATEGORY_LABELS: Record<string, string> = {
  clubs: "Clubs",
  beaches: "Beaches",
  eats: "Eat & drink",
  play: "Games & cinema",
  culture: "Culture",
  landmarks: "Landmarks",
};

/** "Anything" plus one chip per category — shared by the hero and the grid. */
export const CATEGORY_TABS = [
  { value: "all", label: "Anything" },
  ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  })),
];

export const AREA_OPTIONS = [
  "Anywhere",
  "Victoria Island",
  "Ikoyi",
  "Lekki",
  "Lagos Island",
  "Mainland",
  "Ilashe",
];

const MAINLAND = [
  "Yaba",
  "Ikeja",
  "Maryland",
  "Bariga",
  "Ebute Metta",
  "Iganmu",
  "Surulere",
  "Ikorodu",
  "Apapa",
  "Agege",
];
const LEKKI_CORRIDOR = ["Oniru", "Eleko", "Chevron Drive", "Sangotedo"];
const ISLAND_WATER = ["Lagos Island", "Lagos Harbour"];

/**
 * "Lekki" and "Mainland" are corridors rather than single areas, so they
 * match a set of neighbourhoods instead of one exact string.
 */
export function matchesArea(place: { area: string }, area: string) {
  if (area === "Anywhere") return true;
  if (area === "Mainland") return MAINLAND.includes(place.area);
  if (area === "Lekki")
    return place.area.startsWith("Lekki") || LEKKI_CORRIDOR.includes(place.area);
  if (area === "Lagos Island") return ISLAND_WATER.includes(place.area);
  return place.area === area;
}

/**
 * One filter rule for every list: category plus the area corridors.
 *
 * Takes the list to filter rather than reaching for one: the server owns the
 * records, the browser only holds the projection it was handed.
 */
export function filterPlaces<T extends { category: string; area: string }>(
  category: string,
  area: string,
  places: readonly T[],
): T[] {
  return places.filter(
    (place) =>
      (category === "all" || place.category === category) &&
      matchesArea(place, area),
  );
}
