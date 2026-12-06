import climate from "../data/climate.json";

/**
 * Monthly normals for Lagos from data/climate.json, built by
 * scripts/fetch-climate.mjs from the Open-Meteo historical archive (ERA5,
 * CC BY 4.0) over 1991–2020.
 *
 * These are averages, not forecasts: they describe what a month usually does,
 * which is the question "when should I come" actually asks. lib/weather.ts is
 * the seven-day view and never shares a number with this file.
 */
export type ClimateMonth = {
  month: number;
  highC: number;
  lowC: number;
  rainMm: number;
  wetDays: number;
  daysPerMonth: number;
  years: number;
};

export const CLIMATE = climate;
export const climateMonths = climate.months as ClimateMonth[];

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const monthName = (month: number) => MONTH_NAMES[month - 1] ?? "";

export const climateFor = (month: number): ClimateMonth =>
  climateMonths.find((entry) => entry.month === month) ?? climateMonths[0];

/**
 * Rain bands, and they are this guide's own reading of the numbers rather than
 * a meteorological classification: under 60 mm a month, Lagos is drying out;
 * over 150 mm, a plan that needs dry ground needs a backup.
 */
export const WET_BANDS = { dry: 60, wet: 150 } as const;

export type RainBand = "dry" | "mixed" | "wet";

export const rainBand = (month: ClimateMonth): RainBand =>
  month.rainMm < WET_BANDS.dry
    ? "dry"
    : month.rainMm > WET_BANDS.wet
      ? "wet"
      : "mixed";

export const BAND_LABELS: Record<RainBand, string> = {
  dry: "Dry",
  mixed: "Mixed",
  wet: "Wet",
};

const extremes = (pick: (month: ClimateMonth) => number, highest: boolean) =>
  climateMonths.reduce((best, entry) =>
    highest
      ? pick(entry) > pick(best)
        ? entry
        : best
      : pick(entry) < pick(best)
        ? entry
        : best,
  );

export const wettestMonth = extremes((entry) => entry.rainMm, true);
export const driestMonth = extremes((entry) => entry.rainMm, false);
export const hottestMonth = extremes((entry) => entry.highC, true);
export const coolestMonth = extremes((entry) => entry.highC, false);

/** "285 mm on 28 wet days" — the rain line used on the month cards. */
export const rainLine = (month: ClimateMonth) =>
  `${month.rainMm} mm on ${Math.round(month.wetDays)} wet days`;

/** "26.6° / 23.5°" — average high over average low. */
export const tempLine = (month: ClimateMonth) =>
  `${month.highC.toFixed(1)}° / ${month.lowC.toFixed(1)}°`;
