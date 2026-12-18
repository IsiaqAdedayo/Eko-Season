"use client";

import { useRouter } from "next/navigation";
import {
  SHORTLIST_EVENT,
  SHORTLIST_KEY,
  samePick,
  shortlistHref,
  type Pick,
} from "../lib/shortlist";

/**
 * The list lives in two places: the ids in the link, and the picks this device
 * saved. Clearing has to touch both, or the floating "Review & share" bar
 * keeps coming back for rows that are already gone from the page — which is
 * exactly how a finished show got stuck on a reader's list.
 */
type Item = Pick & { label: string };

function readStored(): Pick[] {
  try {
    const raw = window.localStorage.getItem(SHORTLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Pick[]) : [];
  } catch {
    return [];
  }
}

function writeStored(items: Pick[]) {
  try {
    window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(items));
  } catch {
    // Storage blocked: the link is still the list, so removing still works.
  }
  window.dispatchEvent(new Event(SHORTLIST_EVENT));
}

export function ListTools({ items }: { items: Item[] }) {
  const router = useRouter();

  const remove = (pick: Pick) => {
    writeStored(readStored().filter((item) => !samePick(item, pick)));
    const rest = items.filter((item) => !samePick(item, pick));
    router.replace(shortlistHref(rest));
  };

  const clear = () => {
    // Only this list's picks leave the device: a pick saved somewhere else in
    // the guide is not what the reader asked to throw away.
    writeStored(
      readStored().filter(
        (stored) => !items.some((item) => samePick(item, stored)),
      ),
    );
    router.replace("/list");
  };

  if (items.length === 0) return null;

  return (
    <div className="mt-6">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
        On this list
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={`${item.kind}-${item.id}`}>
            <button
              type="button"
              onClick={() => remove(item)}
              aria-label={`Remove ${item.label} from this list`}
              className="relative inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-2 text-xs text-ink/75 transition hover:border-ink/40 hover:text-ink"
            >
              <span className="max-w-[13rem] truncate">{item.label}</span>
              <span aria-hidden className="text-ink/40">
                ×
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={clear}
        className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted underline decoration-ink/25 underline-offset-4 transition hover:text-ink hover:decoration-ink"
      >
        Clear the list
      </button>
    </div>
  );
}
