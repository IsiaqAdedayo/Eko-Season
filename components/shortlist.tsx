"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MAX_PICKS,
  SHORTLIST_EVENT,
  SHORTLIST_FULL_EVENT,
  SHORTLIST_KEY,
  isPick,
  samePick,
  shortlistHref,
  type Pick,
  type PickKind,
} from "../lib/shortlist";
import { hitArea } from "../lib/touch-target";
import pastShows from "../data/past-show-ids.json";

/**
 * Finished shows, written by scripts/stamp-past-shows.mjs before the build.
 *
 * A saved list lives in the browser, so it cannot read the calendar to learn
 * that a night is over. Without this, a show from last week sat in the list
 * and in the "Review & share" count until the reader cleared it by hand.
 */
const FINISHED = new Set<string>(pastShows.ids as string[]);

function read(): Pick[] {
  try {
    const raw = window.localStorage.getItem(SHORTLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed
          .filter(isPick)
          .filter((item) => !(item.kind === "show" && FINISHED.has(item.id)))
          .slice(0, MAX_PICKS)
      : [];
  } catch {
    return [];
  }
}

/**
 * Take a finished show out of the device's copy, not only out of the count.
 *
 * `read()` already hides a night that is over, but hiding leaves it in storage:
 * the next build's id list is the only thing keeping it out, and a share link
 * built by hand from an old list would still carry it. One write on load fixes
 * the stored list itself.
 */
function pruneFinished() {
  try {
    const raw = window.localStorage.getItem(SHORTLIST_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;

    const kept = parsed
      .filter(isPick)
      .filter((item) => !(item.kind === "show" && FINISHED.has(item.id)));
    if (kept.length !== parsed.length) {
      window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(kept));
    }
  } catch {
    // Storage can be blocked (private mode, quota); nothing to prune then.
  }
}

function write(items: Pick[]) {
  try {
    window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(items));
  } catch {
    // Storage can be blocked (private mode, quota); the bar just stays empty.
  }
  window.dispatchEvent(new Event(SHORTLIST_EVENT));
}

export function useShortlist() {
  const [items, setItems] = useState<Pick[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    pruneFinished();
    const sync = () => setItems(read());
    sync();
    setReady(true);
    window.addEventListener(SHORTLIST_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SHORTLIST_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const has = useCallback(
    (kind: PickKind, id: string) =>
      items.some((item) => item.kind === kind && item.id === id),
    [items],
  );

  const toggle = useCallback((pick: Pick) => {
    const current = read();
    const exists = current.some((item) => samePick(item, pick));

    // A full list refuses to grow instead of quietly dropping the pick, so a
    // save can never look like it worked when it didn't. Nothing is written: a
    // write that changes nothing would still fire a change event.
    if (!exists && current.length >= MAX_PICKS) {
      window.dispatchEvent(new Event(SHORTLIST_FULL_EVENT));
      return false;
    }

    write(
      exists
        ? current.filter((item) => !samePick(item, pick))
        : [...current, pick],
    );
    return true;
  }, []);

  return { items, ready, has, toggle, full: items.length >= MAX_PICKS };
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * `icon` is the overlay control that sits on a card's photograph, and its
 * caller positions it (`absolute right-3 top-3` on the media frame). That
 * positioning is also what anchors the 44px target, so an icon button dropped
 * inline would lose it.
 *
 * `pill` is the labelled control that sits inline among the header chips, so it
 * positions itself.
 */
type ButtonProps = {
  kind: PickKind;
  id: string;
  name: string;
  variant?: "icon" | "pill";
  tone?: "light" | "dark";
  className?: string;
};

export function ShortlistButton({
  kind,
  id,
  name,
  variant = "icon",
  tone = "light",
  className = "",
}: ButtonProps) {
  const { has, toggle, full } = useShortlist();
  const saved = has(kind, id);
  // Only *adding* can be refused: a saved pick can always be removed.
  const blocked = full && !saved;
  // The label leads with "List full" because that is the pill's visible text —
  // a name that rewrote it would break the label-in-name match. An icon button
  // has no visible text, but says the same thing in one voice.
  const label = blocked
    ? `List full — remove a pick to save ${name}`
    : saved
      ? `Remove ${name} from your list`
      : `Add ${name} to your list`;
  const blockedLook = blocked ? "cursor-not-allowed opacity-60" : "";

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => toggle({ kind, id })}
        aria-pressed={saved}
        aria-disabled={blocked || undefined}
        aria-label={label}
        className={`relative inline-flex h-9 items-center gap-2 rounded-full border px-4 text-xs font-medium transition ${hitArea} ${blockedLook} ${
          saved
            ? tone === "dark"
              ? "border-transparent bg-gold text-ink"
              : "border-transparent bg-ink text-cream"
            : tone === "dark"
              ? "border-cream/25 text-cream hover:border-cream/60"
              : "border-ink/15 text-ink/75 hover:border-ink/40"
        } ${className}`}
      >
        {saved ? <CheckIcon /> : <PlusIcon />}
        {blocked ? "List full" : saved ? "Saved to list" : "Save to list"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle({ kind, id })}
      aria-pressed={saved}
      aria-disabled={blocked || undefined}
      aria-label={label}
      className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${hitArea} ${blockedLook} ${
        saved
          ? tone === "dark"
            ? "border-transparent bg-gold text-ink"
            : "border-transparent bg-ink text-cream"
          : "border-ink/10 bg-cream/90 text-ink/70 hover:bg-cream"
      } ${className}`}
    >
      {saved ? <CheckIcon /> : <PlusIcon />}
    </button>
  );
}

/**
 * Why a save did nothing.
 *
 * A full list is a property of the share link — it carries at most
 * `MAX_PICKS` — not a fault in the tap, and the button already looks disabled
 * before it is pressed. This explains the refusal when one happens anyway,
 * because a control that simply does nothing is indistinguishable from a
 * broken one. It sits above the review bar, which owns the bottom of the
 * screen once anything is saved.
 */
export function ShortlistNotice() {
  const { items } = useShortlist();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const show = () => setShown(true);
    window.addEventListener(SHORTLIST_FULL_EVENT, show);
    return () => window.removeEventListener(SHORTLIST_FULL_EVENT, show);
  }, []);

  useEffect(() => {
    if (!shown) return;
    const timer = window.setTimeout(() => setShown(false), 6000);
    return () => window.clearTimeout(timer);
  }, [shown]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4"
    >
      {shown && (
        <p className="pointer-events-auto max-w-sm rounded-2xl bg-ink px-4 py-3 text-center text-xs leading-relaxed text-cream shadow-[0_20px_40px_-20px_rgba(23,16,11,0.6)]">
          Your list is full — {MAX_PICKS} is as many as a share link carries.
          Remove one, or{" "}
          <Link
            href={shortlistHref(items)}
            className="underline underline-offset-4"
          >
            review your list
          </Link>
          .
        </p>
      )}
    </div>
  );
}

export function ShortlistBar() {
  const { items, ready } = useShortlist();
  const pathname = usePathname();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // The home hero has its own bottom bar; only show ours once it's gone.
      const threshold = pathname === "/" ? window.innerHeight * 0.9 : 160;
      setPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  if (!ready || items.length === 0 || pathname === "/list" || !pastHero) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 sm:bottom-6 sm:justify-end sm:pr-6">
      <Link
        href={shortlistHref(items)}
        className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2.5 pl-2.5 pr-5 text-cream shadow-[0_20px_40px_-20px_rgba(23,16,11,0.6)] transition hover:bg-ember"
      >
        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-ink">
          {items.length}
        </span>
        <span className="text-sm font-medium">Review &amp; share</span>
        <span aria-hidden>→</span>
      </Link>
    </div>
  );
}
