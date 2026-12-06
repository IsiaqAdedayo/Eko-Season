"use client";

import { AREA_OPTIONS, CATEGORY_TABS } from "../lib/place-taxonomy";

type Props = {
  category: string;
  area: string;
  onCategory: (category: string) => void;
  onArea: (area: string) => void;
  /** The home page lets the hero pick the area, so it hides the area row. */
  showAreas?: boolean;
};

/**
 * The category and area chips, used by the home grid and the /places browser.
 * One implementation so the two lists can't disagree about what a filter
 * looks like or which one is active.
 */
export function PlaceFilters({
  category,
  area,
  onCategory,
  onArea,
  showAreas = true,
}: Props) {
  return (
    <>
      <div
        role="group"
        aria-label="Filter by category"
        className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1"
      >
        {CATEGORY_TABS.map((item) => {
          const selected = category === item.value;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onCategory(item.value)}
              aria-pressed={selected}
              /* Height, not a pseudo hit area: chips sit 8px apart in a
                 scrolling row, so an invisible 44px box around a 34px chip
                 would land partly on its neighbours — the gap has to be real
                 space. min-h-11 is that space. */
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs transition ${
                selected
                  ? "border-ink bg-ink font-medium text-cream"
                  : "border-ink/15 text-ink/70 hover:border-ink/40"
              }`}
            >
              {selected && (
                <span aria-hidden className="mr-1">
                  ✓
                </span>
              )}
              {item.label}
            </button>
          );
        })}

        {area !== "Anywhere" && (
          <button
            type="button"
            onClick={() => onArea("Anywhere")}
            aria-label={`Remove ${area} filter`}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-ember/40 bg-ember/10 px-4 text-xs text-alert"
          >
            {area} <span aria-hidden>×</span>
          </button>
        )}
      </div>

      {showAreas && (
        <div
          role="group"
          aria-label="Filter by area"
          className="no-scrollbar mt-2 flex items-center gap-2 overflow-x-auto pb-1 text-xs"
        >
          <span
            aria-hidden
            className="shrink-0 pr-1 uppercase tracking-[0.2em] text-muted"
          >
            Where
          </span>
          {AREA_OPTIONS.map((option) => {
            const selected = area === option;

            return (
              <button
                key={option}
                type="button"
                onClick={() => onArea(option)}
                aria-pressed={selected}
                className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-3 transition ${
                  selected
                    ? "bg-gilt-200 font-medium text-ink"
                    : "text-ink/60 hover:text-ink"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
