#!/usr/bin/env node
/**
 * Contrast guard for the warm palette.
 *
 * Three jobs:
 *
 * 1. Assert that every text token clears WCAG AA (4.5:1) on every ground it is
 *    allowed to sit on. The hexes are read from app/globals.css, so a palette
 *    tweak fails here rather than shipping a label nobody can read.
 *
 * 2. Keep the failing utilities from coming back. `text-ember` (3.4–3.9 on warm
 *    grounds), `text-gold` (1.7–2.0) and `text-gilt-400` (3.0–3.4) are all
 *    below AA at label sizes, so text uses `text-gilt-500` on light grounds and
 *    `text-gilt-300` on ink, and red text uses `text-alert`. The decorative
 *    roles (fills, borders, rings, rules) keep their own tokens.
 *
 * 3. Verify the cream ramp on the ink sections. Light text there is cream at
 *    one of three alphas — /90 primary, /70 secondary, /55 quiet — and each
 *    step is composited over the grounds a caption can sit on, including the
 *    lifted panel a drawn card uses. The opacities this replaced (/35, /40,
 *    /45) measured 3.1–4.3 and were invisible to the token checks above,
 *    because a hex token says nothing about a utility's alpha.
 *
 * Runs before `npm run build` and inside `npm test`.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CSS = path.join(ROOT, "app", "globals.css");
const AA_SMALL = 4.5;
const EPSILON = 0.005; // 4.50 sits exactly on the line; don't fail on rounding

const hex = (name) => {
  const css = readFileSync(CSS, "utf8");
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match) throw new Error(`--color-${name} is missing from app/globals.css`);
  return match[1];
};

const channel = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

const luminance = (h) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** A utility's colour is its alpha over a ground; compare the blend, not the token. */
const over = (fg, bg, alpha) =>
  rgb(fg).map((c, i) => Math.round(alpha * c + (1 - alpha) * rgb(bg)[i]));

const toHex = (channels) =>
  "#" + channels.map((c) => c.toString(16).padStart(2, "0")).join("");

/** Text tokens and the grounds each is allowed on. */
const PAIRS = [
  // body and secondary text
  ["ink", "cream"],
  ["ink", "sand"],
  ["ink", "gilt-100"],
  ["muted", "cream"],
  ["muted", "sand"],
  ["muted", "gilt-100"],
  // labels, links and figures on warm grounds
  ["gilt-500", "cream"],
  ["gilt-500", "sand"],
  ["gilt-500", "gilt-100"],
  // red text (warnings, hovers, badges) on warm grounds
  ["alert", "cream"],
  ["alert", "sand"],
  ["alert", "gilt-100"],
  // light text on ink
  ["cream", "ink"],
  ["gilt-300", "ink"],
  ["gold", "ink"],
  ["ember", "ink"],
];

/**
 * The cream ramp on the ink sections, as an alpha of the cream token.
 *
 * Three steps, not eleven: the captions had drifted through /35, /40, /45,
 * /50, /55, /60, /65, /70 and /80, and the lower half of that range was
 * below AA. Each step is checked against both grounds text is allowed on — the
 * ink section itself, and the slightly lifted panel a drawn card uses, where
 * the quiet step has the least room.
 */
const CREAM_RAMP = [
  [0.9, "primary"],
  [0.7, "secondary"],
  [0.55, "quiet"],
];

/** Grounds a caption may sit on: the section ink, and card-artwork.tsx's panel. */
const DARK_GROUNDS = [
  ["ink", hex("ink")],
  ["artwork panel", "#241a12"],
];

/** Class names that may not carry text at label sizes. */
const BANNED = [
  { pattern: /text-ember\b/g, why: "use text-alert for red text, or text-gilt-500 for a label" },
  { pattern: /text-gold\b/g, why: "use text-gilt-500 on warm grounds, text-gilt-300 on ink" },
  { pattern: /text-gilt-400\b/g, why: "gilt-400 is a border/rule step; use text-gilt-500" },
  {
    pattern: /text-cream\/(?!55\b|70\b|90\b)\d/g,
    why: "cream text on ink is /90 primary, /70 secondary, /55 quiet — no other step clears AA",
  },
];

const filesUnder = (dir) => {
  const out = [];
  for (const entry of readdirSync(path.join(ROOT, dir))) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const rel = path.join(dir, entry);
    const full = path.join(ROOT, rel);
    if (statSync(full).isDirectory()) out.push(...filesUnder(rel));
    else if (/\.tsx?$/.test(entry)) out.push(rel);
  }
  return out;
};

const problems = [];

for (const [fg, bg] of PAIRS) {
  const value = ratio(hex(fg), hex(bg));
  if (value + EPSILON < AA_SMALL) {
    problems.push(
      `--color-${fg} on --color-${bg}: ${value.toFixed(2)}:1, needs ${AA_SMALL}:1`,
    );
  }
}

for (const [alpha, step] of CREAM_RAMP) {
  for (const [ground, groundHex] of DARK_GROUNDS) {
    const blended = toHex(over(hex("cream"), groundHex, alpha));
    const value = ratio(blended, groundHex);
    if (value + EPSILON < AA_SMALL) {
      problems.push(
        `text-cream/${Math.round(alpha * 100)} (${step}) on ${ground}: ${value.toFixed(2)}:1, needs ${AA_SMALL}:1`,
      );
    }
  }
}

let scanned = 0;
for (const file of [...filesUnder("app"), ...filesUnder("components")]) {
  scanned++;
  const lines = readFileSync(path.join(ROOT, file), "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const { pattern, why } of BANNED) {
      pattern.lastIndex = 0;
      if (pattern.test(line)) {
        problems.push(`${file}:${i + 1}: ${line.trim().slice(0, 90)} — ${why}`);
      }
    }
  });
}

if (problems.length > 0) {
  console.error(`contrast: ${problems.length} problem(s)\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error(
    "\nText must clear 4.5:1. Light grounds: ink, muted, gilt-500, alert." +
      " Ink surfaces: cream, gilt-300, and the cream ramp /90, /70, /55.",
  );
  process.exit(1);
}

console.log(
  `contrast ok — ${PAIRS.length} token pairs and ` +
    `${CREAM_RAMP.length}×${DARK_GROUNDS.length} cream-ramp steps clear ` +
    `${AA_SMALL}:1, ${scanned} components/pages free of sub-AA text colours`,
);
