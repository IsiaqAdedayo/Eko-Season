"use client";

import { useEffect } from "react";

/**
 * Next's client router restores scroll on navigation and can do it after
 * hydration, so an incoming `#fragment` is not reliably honoured. On a page
 * whose cards are addressed by anchor (the film slate), that means a shared or
 * searched link lands at the top of the page instead of on the card.
 *
 * The offset is computed from the fixed header rather than from
 * `scroll-margin`, which this browser ignores for programmatic scrolls. The
 * jump is forced past `scroll-behavior: smooth` so a deep link is already in
 * place when the page settles.
 */
const GAP = 28;

function jumpToHash() {
  const id = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  if (!id) return;

  const target = document.getElementById(id);
  if (!target) return;

  const header = document.querySelector("header");
  const offset = (header?.getBoundingClientRect().height ?? 68) + GAP;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;

  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, Math.max(0, top));
  root.style.scrollBehavior = previous;
}

export function HashScroll() {
  useEffect(() => {
    // Once after hydration, once after late layout (images, fonts), and on any
    // in-page link that changes only the hash.
    const frame = requestAnimationFrame(jumpToHash);
    const timer = window.setTimeout(jumpToHash, 180);
    window.addEventListener("load", jumpToHash);
    window.addEventListener("hashchange", jumpToHash);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("load", jumpToHash);
      window.removeEventListener("hashchange", jumpToHash);
    };
  }, []);

  return null;
}
