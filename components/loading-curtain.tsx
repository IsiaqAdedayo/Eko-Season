"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/* ---------------------------------------------------------------------------
 * First-load curtain: the lagoon, and a danfo on it.
 *
 * Two bodies of ink water hold the screen while the page builds — one above,
 * one below — meeting at a wavy waterline that runs the full width. A danfo,
 * the yellow-and-black minibus the city actually runs on, drives that
 * waterline from left to right as the page loads: the progress bar is the
 * city moving, not a hairline filling up. When the page is ready the bus
 * rides up with the near water and the two seas part, top and bottom,
 * opening the site between them.
 *
 * The count follows what it is actually hiding — the hero photograph and the
 * webfonts — not a fixed timer, so the water parts when the page is ready
 * rather than when a stopwatch says so. It deliberately does not wait on
 * `window.load`: that fires only when every image has arrived, so a gallery
 * photograph far down the page used to keep the cover down. A floor stops it
 * flashing on a warm cache; a ceiling stops one slow third-party image
 * holding the site.
 *
 * It is a front door, not a toll booth: it plays on the first hard load of a
 * session that lands on the guide's home page, and is skipped entirely for a
 * deep link (someone opening /places/… from a shared URL wants the place, not
 * a ceremony), for a reload, and for any later load in the same session.
 * app/layout.tsx makes that call in a one-line inline script before first
 * paint and marks the root `data-curtain="skip"`, so a skipped cover is never
 * painted at all. The one remembered flag lives in sessionStorage — a single
 * key, gone with the tab.
 *
 * Built for a cheap phone: no canvas, no WebGL, no images, no filters. Two
 * inline SVGs of a handful of paths, everything animated is a transform, and
 * the only endless animation is one slow drift on a single group per panel.
 * Under prefers-reduced-motion the water is not drawn at all and the cover
 * simply fades.
 * ------------------------------------------------------------------------- */

const MIN_MS = 800; // floor: never flash, even from cache
const MAX_MS = 6000; // ceiling: lift the cover regardless of load state
const HOLD_MS = 140; // a beat at 100% before the water parts
/* The panels part top and bottom, so each one crosses its own 56% of the
 * screen — roughly twice the distance of the old side-by-side split. The open
 * is set for that travel, not for the old one: at phone size a panel moves
 * ~490px, and 1150ms puts the screen clear at ~865ms, only a beat longer than
 * the 677ms the short split took. Shortening it back toward 900 would make the
 * water snap away; much past 1200 and the last stretch is a crawl under the
 * edge of the screen that nobody sees but everybody waits out. */
const OPEN_MS = 1150; // how long the two panels take to clear the screen
const OPEN_MS_LITE = 800; // the same move, shorter, on a slow phone
const REDUCED_OPEN_MS = 260; // reduced motion: the plate only fades (200ms CSS)
const UNMOUNT_SLACK_MS = 90; // never unmount before the last frame has landed
const HIDDEN_UNMOUNT_MS = 120; // background tab: no parting, just take the cover away
const CREEP_TO = 88; // the count does not pass this until the page is ready
const TAIL_MS = 420; // time from ready to 100

/* The one number both the CSS transition and the unmount timer read: handed
 * to the stylesheet as --curtain-open below, so the two can never disagree. */

/** Written when the curtain plays. Layout reads it before paint. The only
 *  flag this feature keeps, and scoped to the session rather than the device. */
const SEEN_KEY = "eko.curtain.seen";

/** A frame budget of 26ms is about 38fps: below that the drift is not worth
 *  its paint, and the light tier is the honest rendering. */
const SLOW_FRAME_MS = 26;

/* Everything the water does is composited, but the endless drift still costs a
 * paint on a weak GPU. So the curtain has two builds: the full one on anything
 * that can carry it, and a lighter one on cheap phones and slow connections —
 * no swells, no drift, no bloom, a flat warm wash instead of the radial, and a
 * shorter open. Same waterline, same bus, same count.
 *
 * Detection is deliberately conservative: a device has to look weak on
 * something other than viewport width, because a small screen is not the same
 * thing as a slow phone. The frame probe catches anything the hints miss. */
function looksLight(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && /2g/.test(conn.effectiveType)) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return true;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) {
    return true;
  }
  return false;
}

/* Read once per page: the flag never changes while the curtain is up. */
let seenCache: boolean | null = null;
function alreadySeen(): boolean {
  if (seenCache !== null) return seenCache;
  try {
    seenCache = window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    // Storage blocked (private mode, hardened settings): there is nothing to
    // remember with, so the honest fallback is to show the curtain.
    seenCache = false;
  }
  return seenCache;
}

function markSeen() {
  seenCache = true;
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Same as above: showing it again is not a failure.
  }
}

/* app/layout.tsx decides before paint whether this load gets the curtain at
 * all: a deep link, a reload, or a session that has already had it. The flag
 * is read from the window as well as the attribute, so a hydration recovery
 * that rewrites the root element cannot resurrect the cover on a deep link. */
function skipRequested(): boolean {
  if ((window as Window & { __ekoCurtainSkip?: boolean }).__ekoCurtainSkip) return true;
  return document.documentElement.dataset.curtain === "skip";
}

/** Ruled out up front, or the curtain has already run this session. */
function curtainDone(): boolean {
  return skipRequested() || alreadySeen();
}

/* The waterline is sampled from two sines, so the horizon reads as a swell
   rather than a straight rule. Units are viewBox units; each panel stretches
   them to whatever screen it lands on. The panels overlap at the seam so no
   gap can show before they move. */
const EDGE_STEPS = 48;
const EDGE_AMP = 4;

function edgePoints(side: "top" | "bottom") {
  const base = side === "top" ? 93 : 7;
  return Array.from({ length: EDGE_STEPS + 1 }, (_, i) => {
    const x = (i / EDGE_STEPS) * 100;
    // One long swell with a shorter chop on it: sampled fine enough that the
    // silhouette is a curve, not a zigzag.
    const swell = Math.sin(i * 0.62) * 0.62 + Math.sin(i * 0.21 + 1.4) * 0.38;
    const y = base + swell * EDGE_AMP;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
}

/* Each panel is water poured from its own edge of the screen toward the
   middle. The sliver where one crest dips away from the other is filled by the
   flat water behind (see .curtain-under), never by a hole. */
function edgeFill(side: "top" | "bottom") {
  const points = edgePoints(side).join(" L");
  return side === "top"
    ? `M0,0 L${points} L100,0 Z`
    : `M0,100 L${points} L100,100 Z`;
}

function edgeLine(side: "top" | "bottom", offset = 0) {
  return `M${edgePoints(side)
    .map((point) => {
      const [x, y] = point.split(",");
      return `${x},${(Number(y) + offset).toFixed(2)}`;
    })
    .join(" L")}`;
}

/* Three long swells per panel, drawn wider than the viewBox so the drift has
   no visible end. One sine period is 2π / 0.55 ≈ 11.42 samples, and each
   sample is 134 / 44 ≈ 3.045 units, so a period is ~34.8 units — exactly how
   far the drift travels, which is what makes the loop seamless. */
function swellPaths() {
  return [24, 48, 72].map((row, r) =>
    Array.from({ length: 45 }, (_, i) => {
      const x = (i / 44) * 134 - 17;
      const y = row + Math.sin(i * 0.55 + r * 1.7) * 6;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(" L"),
  );
}

const SWELLS = swellPaths();

function SeaWave({ side }: { side: "top" | "bottom" }) {
  const fill = edgeFill(side);
  const gradientId = `curtain-sea-${side}`;
  const clipId = `curtain-clip-${side}`;

  return (
    <div className={`curtain-sea curtain-sea--${side}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {/* Each panel is darkest at the edge of the screen and lifts toward
              the waterline, so the two join as one body of water catching the
              last light rather than two plates meeting. */}
          <linearGradient
            id={gradientId}
            x1="0"
            y1={side === "top" ? "0" : "1"}
            x2="0.3"
            y2={side === "top" ? "1" : "0"}
          >
            <stop offset="0" stopColor="#17100b" />
            <stop offset="0.55" stopColor="#241811" />
            <stop offset="1" stopColor="#2e2015" />
          </linearGradient>
          <clipPath id={clipId}>
            <path d={fill} />
          </clipPath>
        </defs>

        <path d={fill} fill={`url(#${gradientId})`} />

        <g clipPath={`url(#${clipId})`}>
          <g className="curtain-drift">
            {SWELLS.map((d, i) => (
              <path
                key={i}
                className={`curtain-swell ${i === 1 ? "curtain-swell--near" : ""}`}
                d={`M${d}`}
              />
            ))}
            {SWELLS.slice(0, 2).map((d, i) => (
              <path
                key={`glint-${i}`}
                className="curtain-glint"
                d={`M${d}`}
                transform="translate(0 1.2)"
              />
            ))}
          </g>
        </g>

        {/* The crest: one lit lip where the near water ends. Only the panel in
            front draws it, so the seam is a single waterline, not a pair. */}
        {side === "top" && (
          <>
            <path className="curtain-bloom" d={edgeLine(side, 0.7)} fill="none" />
            <path className="curtain-crest" d={edgeLine(side)} fill="none" />
          </>
        )}
      </svg>
    </div>
  );
}

/* A danfo in profile: gold body, dark windows and skirt, wheels with gold
   hubs. Roughly 120 × 48 units, so it keeps its shape at any width. */
function DanfoBus() {
  return (
    <div className="curtain-bus" aria-hidden="true">
      <svg viewBox="0 0 120 48" aria-hidden="true">
        <rect x="4" y="8" width="112" height="28" rx="6" fill="var(--color-gold)" />
        {/* a lit top edge, so the body reads as painted metal */}
        <rect x="8" y="9.4" width="104" height="1.4" rx="0.7" fill="#fff7ec" opacity="0.4" />
        {/* windows */}
        <rect x="10" y="12.5" width="20" height="11.5" rx="2" fill="#17100b" />
        <rect x="34" y="12.5" width="20" height="11.5" rx="2" fill="#17100b" />
        <rect x="58" y="12.5" width="20" height="11.5" rx="2" fill="#17100b" />
        <rect x="82" y="12.5" width="20" height="11.5" rx="2" fill="#17100b" />
        {/* the black skirt and bumper every danfo wears */}
        <rect x="4" y="26" width="112" height="6" fill="#17100b" />
        <rect x="2" y="33" width="116" height="5" rx="2.5" fill="#17100b" />
        {/* wheels */}
        <circle cx="30" cy="38" r="7" fill="#17100b" />
        <circle cx="90" cy="38" r="7" fill="#17100b" />
        <circle cx="30" cy="38" r="2.6" fill="var(--color-gold)" />
        <circle cx="90" cy="38" r="2.6" fill="var(--color-gold)" />
      </svg>
    </div>
  );
}

export function LoadingCurtain() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const [opening, setOpening] = useState(false);
  const [gone, setGone] = useState(false);
  const [lite, setLite] = useState(false);
  /* The value is read inside finish(), which runs from a timer, so it lives in
     a ref as well as in state. */
  const liteRef = useRef(false);
  const openMs = lite ? OPEN_MS_LITE : OPEN_MS;

  const goLite = () => {
    liteRef.current = true;
    setLite(true);
  };

  /* Hardware and connection first — these are known before the first frame. */
  useEffect(() => {
    if (curtainDone()) return;
    if (looksLight()) goLite();
  }, []);

  /* Then the only measurement that matters: how fast is a frame actually
     arriving while this is on screen? Ten frames, then decide. A hidden tab
     reports nothing useful — and restored tabs are exactly the ones that may
     be weak — so the probe waits for the tab to be visible instead of
     guessing or never running at all. */
  useEffect(() => {
    if (liteRef.current || curtainDone()) return;
    let raf = 0;
    let started = false;
    let stopped = false;

    const probe = () => {
      // A curtain that has already finished has nothing left to downgrade.
      if (started || stopped || liteRef.current || curtainDone()) return;
      started = true;
      // One verdict per page: the listener has done its job.
      document.removeEventListener("visibilitychange", onVisibility);
      let frames = 0;
      let total = 0;
      let last = performance.now();
      const tick = (now: number) => {
        total += now - last;
        last = now;
        frames += 1;
        if (frames < 10) {
          raf = requestAnimationFrame(tick);
        } else if (total / frames > SLOW_FRAME_MS) {
          goLite();
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden) probe();
    };

    if (document.hidden) {
      document.addEventListener("visibilitychange", onVisibility);
    } else {
      probe();
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    // A deep link, a reload, or a session that has had its opening: layout has
    // already hidden the markup, and there is nothing to count toward.
    if (curtainDone()) {
      setGone(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const start = performance.now();
    // Under reduced motion the water never moves, so the cover is a 200ms fade
    // and the walk to 100% should not hold it open for the panelling's sake.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let progressTimer: number | undefined;
    let finished = false;
    const timers: number[] = [];

    // --- what "ready" means: the hero photograph and the webfonts ---
    /* Not `window.load`. That event waits for every image on the page — the
     * twelve photographs below the fold, the venue galleries, whatever a deep
     * link pulls in — so one slow picture nobody can see used to hold the
     * front door shut. The cover is hiding the hero, so the hero is what it
     * waits for; everything else can arrive behind an already-open page. The
     * img is marked `data-hero-photo` in components/hero.tsx. A page with no
     * such image has nothing to wait for and is ready at the fonts. */
    const hero = document.querySelector<HTMLImageElement>("img[data-hero-photo]");
    let heroReady = !hero || (hero.complete && hero.naturalWidth > 0);
    // An image that fails is settled too: a broken photo must not keep the
    // cover down any longer than a slow one.
    const onHeroSettled = () => {
      heroReady = true;
    };
    if (hero && !heroReady) {
      hero.addEventListener("load", onHeroSettled);
      hero.addEventListener("error", onHeroSettled);
    }

    let fontsReady = !document.fonts;
    if (document.fonts) {
      document.fonts.ready
        .then(() => {
          fontsReady = true;
        })
        .catch(() => {
          // A failed font load is not a reason to hold the page.
          fontsReady = true;
        });
    }
    // Do not wait on fonts forever if the network stalls.
    timers.push(
      window.setTimeout(() => {
        fontsReady = true;
      }, 2500),
    );

    const isReady = () => heroReady && fontsReady;

    /* Back/forward cache: this page can be frozen mid-load and restored much
     * later, with the count stopped where it was and no load event coming.
     * The cover has had its moment — lift it immediately rather than restore
     * a curtain over a page that is already finished. Hidden synchronously so
     * a frozen frame of water is never painted on the way out — display, not
     * visibility, because the CSS failsafe's keyframe outranks an inline
     * visibility for as long as it is filling. */
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      finished = true;
      markSeen();
      el.style.display = "none";
      setGone(true);
    };
    window.addEventListener("pageshow", onPageShow);

    const finish = () => {
      if (finished) return;
      finished = true;
      if (progressTimer !== undefined) window.clearInterval(progressTimer);
      if (pctRef.current) pctRef.current.textContent = "100";
      // The bus is at the right-hand end of the waterline.
      el.style.setProperty("--pct", "1");
      // Remembered here, not at mount: a visitor who leaves mid-load has not
      // really had the opening, and should get it next time.
      markSeen();

      // Nobody is watching: a 1.15s parting behind a hidden tab is frames
      // spent for no one, and it leaves the tab frozen mid-transition to be
      // restored looking half-open. Skip it and take the cover away on the
      // next short tick instead.
      if (document.hidden) {
        timers.push(
          window.setTimeout(() => {
            el.style.pointerEvents = "none";
            setGone(true);
          }, HIDDEN_UNMOUNT_MS),
        );
        return;
      }

      timers.push(
        window.setTimeout(() => {
          el.style.pointerEvents = "none";
          // Everything after this is CSS: the near water lifts, the far water
          // drops, and the bus rides up with the near water.
          setOpening(true);
          timers.push(
            window.setTimeout(
              () => {
                setGone(true);
              },
              // Same source as the CSS transition: never a second copy.
              reduced
                ? REDUCED_OPEN_MS
                : (liteRef.current ? OPEN_MS_LITE : OPEN_MS) + UNMOUNT_SLACK_MS,
            ),
          );
        }, reduced ? 0 : HOLD_MS),
      );
    };

    // A timer, not requestAnimationFrame: browsers pause frames on a hidden or
    // occluded tab, which would leave the count at 0 and the cover down.
    // The number is computed from elapsed time, never accumulated per tick, so
    // a throttled tab still counts at the same rate.
    let readyAt: number | null = null;
    let value = 0;
    const step = () => {
      const now = performance.now();
      const elapsed = now - start;
      if (readyAt === null && elapsed >= MIN_MS && isReady()) readyAt = now;

      // Before ready: creep toward CREEP_TO, always moving, never exceeding it.
      const creep = Math.min(CREEP_TO, (elapsed / MIN_MS) * CREEP_TO);
      value =
        readyAt === null
          ? creep
          : Math.min(
              100,
              CREEP_TO + ((now - readyAt) / TAIL_MS) * (100 - CREEP_TO),
            );

      if (pctRef.current) {
        pctRef.current.textContent = String(Math.round(value));
      }
      // The bus: 0 at the left kerb, 1 at the right one. CSS does the rest.
      el.style.setProperty("--pct", (value / 100).toFixed(4));

      if (value >= 100 || elapsed >= MAX_MS) finish();
    };
    progressTimer = window.setInterval(step, 50);
    step();

    return () => {
      if (progressTimer !== undefined) window.clearInterval(progressTimer);
      if (hero) {
        hero.removeEventListener("load", onHeroSettled);
        hero.removeEventListener("error", onHeroSettled);
      }
      window.removeEventListener("pageshow", onPageShow);
      for (const t of timers) window.clearTimeout(t);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={containerRef}
      className="loading-curtain"
      data-state={opening ? "opening" : "loading"}
      data-tier={lite ? "lite" : "full"}
      style={{ "--curtain-open": `${openMs}ms`, "--pct": 0 } as CSSProperties}
      aria-hidden="true"
    >
      {/* Water behind the two panels: only visible in the sliver where their
          crests disagree, so the seam is never a hole. */}
      <div className="curtain-under" aria-hidden="true" />

      {/* Far water first, near water second: the near crest draws over the far
          panel, so the waterline is a single line. */}
      <SeaWave side="bottom" />
      <SeaWave side="top" />

      {/* Lamplight on the water, sitting on the waterline. */}
      <div className="curtain-glow" aria-hidden="true" />

      <DanfoBus />

      <div className="curtain-inner">
        <p className="curtain-kicker">The Lagos guide</p>
        <p className="curtain-mark">Èkó Season</p>
        <p className="curtain-status">
          <span ref={pctRef}>0</span>
          <span className="curtain-pct">%</span>
        </p>
      </div>

      {/* JS off: the cover would never lift, so keep it out of the way. */}
      <noscript>
        <style>{`.loading-curtain{display:none}`}</style>
      </noscript>
    </div>
  );
}
