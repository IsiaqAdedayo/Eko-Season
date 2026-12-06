"use client";
import { hitArea } from "../lib/touch-target";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { sections } from "../data/sections";
import { FILTER_EVENT, type PlaceFilter } from "../lib/filters";
import type { CardPlace } from "../lib/place-cards";
import { filterPlaces } from "../lib/place-taxonomy";
import { CardGrid } from "./card";
import { PlaceCard } from "./place-card";
import { PlaceFilters } from "./place-filters";

/** The home grid is a digest: eight cards, filters still applied in full. */
const HOME_LIMIT = 8;

/**
 * The grid itself, given only what a card draws. The records live on the
 * server (lib/place.ts) and arrive as this projection, so the browser bundle
 * does not carry every address, note and gallery in the guide.
 */
export function PlacesSection({ places }: { places: CardPlace[] }) {
  const [category, setCategory] = useState("all");
  const [area, setArea] = useState("Anywhere");

  // The hero's plan bar filters this grid without navigating.
  useEffect(() => {
    const onFilter = (event: Event) => {
      const detail = (event as CustomEvent<PlaceFilter>).detail;
      setCategory(detail.category || "all");
      setArea(detail.area || "Anywhere");
    };
    window.addEventListener(FILTER_EVENT, onFilter);
    return () => window.removeEventListener(FILTER_EVENT, onFilter);
  }, []);

  const visible = useMemo(
    () => filterPlaces(category, area, places),
    [category, area, places],
  );

  const shown = visible.slice(0, HOME_LIMIT);

  // Filters carry over to the full list, so "see all" never loses the choice.
  const fullListHref = (() => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (area !== "Anywhere") params.set("area", area);
    const query = params.toString();
    return `/places${query ? `?${query}` : ""}`;
  })();

  return (
    <section id="places" className="bg-cream px-6 py-20 sm:px-10 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gilt-500">
              {sections.places.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              {sections.places.title}
            </h2>
          </div>
          <div className="max-w-sm">
            <p className="text-sm leading-relaxed text-muted">
              {visible.length} spots across the island and the mainland,
              filtered for what you actually want to do tonight.
            </p>
            <Link
              href={fullListHref}
              className={`relative mt-2 inline-block text-xs text-alert underline-offset-4 hover:underline ${hitArea}`}
            >
              {visible.length < places.length
                ? `See all ${visible.length} in the full list →`
                : `See all ${places.length} places →`}
            </Link>
          </div>
        </div>

        <PlaceFilters
          category={category}
          area={area}
          onCategory={setCategory}
          onArea={setArea}
          showAreas={false}
        />

        <CardGrid columns={4} className="mt-8">
          {shown.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </CardGrid>

        {visible.length > shown.length && (
          <p className="mt-8 text-sm text-muted">
            Showing {shown.length} of {visible.length}.{" "}
            <Link
              href={fullListHref}
              className="text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              The other {visible.length - shown.length} are in the full list
            </Link>
            .
          </p>
        )}

        {visible.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-ink/20 p-10 text-center text-sm text-muted">
            Nothing in that corner of the city yet. Try another area.
          </p>
        )}
      </div>
    </section>
  );
}
