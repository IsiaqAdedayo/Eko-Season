import Link from "next/link";
import { hitAreaBelow } from "../lib/touch-target";

/**
 * The guide's card system, in one place.
 *
 * Every card is a photograph (or a drawn panel) sitting directly on the page's
 * own ground with the words beneath it — no panel, no border, no drop shadow,
 * no lift. Only the picture moves, a slow 1.05 zoom, so a wall of them stays
 * calm. The pieces below are the anatomy: media frame, caption, eyebrow, title,
 * secondary line, note, action.
 *
 * They live here rather than being retyped in each card because they had
 * already drifted — the note's spacing was 4px on one card and 8px on another,
 * and only some titles changed colour on hover. A card now gets its rhythm by
 * composing these, so the place, dish, show and movie grids read as one system.
 *
 * `tone` is explicit rather than inherited: React context is unavailable in
 * server components, and the colour difference between a light section and the
 * ink one is small enough to state at each call site.
 *
 * Light text on the ink sections is cream at one of three steps only — /90 for
 * a primary line, /70 for secondary, /55 for the quietest caption. Each step is
 * checked against the ink ground and the lifted panel a drawn card uses, where
 * the quiet step has least room; nothing lower than /55 clears 4.5:1, so the
 * guard in scripts/check-contrast.mjs refuses any other step.
 */

type Tone = "light" | "dark";

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

/**
 * The card's focus ring, drawn on the card rather than on the title.
 *
 * The focusable thing is the title's link, but that link's `after` overlay is
 * the picture and the caption — the whole card is the target — so a ring
 * around two lines of text under the picture points at a quarter of what the
 * reader is about to open. `:has()` keeps the ring tied to that one link: the
 * save button and the ticket link have rings of their own and must not light
 * up the card around them.
 */
const focusRing =
  "has-[.card-title-link:focus-visible]:outline-2 has-[.card-title-link:focus-visible]:outline-offset-4 has-[.card-title-link:focus-visible]:outline-ember";

/**
 * The photograph's zoom, kept here so the three photo cards cannot write it
 * three ways. Hover and keyboard focus lift the picture alike — a reader on a
 * keyboard gets the same cue a pointer does — and both sit behind
 * `motion-safe:`, so a reader who asked for less motion gets a still picture.
 */
export const photoZoom =
  "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.05] motion-safe:group-has-[.card-title-link:focus-visible]:scale-[1.05]";

/**
 * The card itself: the positioning context for the title's inset link, and the
 * `group` every hover state hangs off.
 */
export function Card({
  children,
  id,
  className,
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <article
      id={id}
      className={cx("group relative flex flex-col", focusRing, className)}
    >
      {children}
    </article>
  );
}

/**
 * The card grid. Column counts are 3 or 4; the gaps are the system's, not the
 * page's, so a grid can't be re-spaced by accident.
 */
export function CardGrid({
  children,
  columns = 3,
  className,
}: {
  children: React.ReactNode;
  columns?: 3 | 4;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "grid gap-x-5 gap-y-10 sm:grid-cols-2",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * The media frame. The default is 4:3; poster cards can use 3:4 for a taller
 * frame. It is `relative` because every badge, pill and save button on a card
 * floats on the picture; `rounded-2xl` is the shape the caption's link overlay
 * matches, so a tap anywhere in the frame belongs to the card.
 *
 * `ground` fills the frame while a photograph loads. Use it on light sections
 * (sand); on the ink section a cream block would flash, so those frames are
 * left empty.
 *
 * The one thing a card is allowed to move is a photograph's slow 1.05 zoom, and
 * it comes from `photoZoom` — written once, behind `motion-safe:`, so it stays
 * still for a reader who asked for less motion.
 */
export function CardMedia({
  children,
  ground,
  aspect = "4/3",
  className,
}: {
  children: React.ReactNode;
  ground?: "sand";
  aspect?: "4/3" | "3/4";
  className?: string;
}) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-2xl",
        aspect === "3/4" ? "aspect-[3/4]" : "aspect-[4/3]",
        ground === "sand" && "bg-sand",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * The words under the picture. `gap-1.5` holds the eyebrow, name and secondary
 * line as one cluster; the note then sets itself apart with its own `pt-2`, so
 * a caption has two levels instead of four equal lines.
 */
export function CardCaption({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex flex-1 flex-col gap-1.5 pt-4", className)}>
      {children}
    </div>
  );
}

/**
 * The small line above the name: the area, the number in a series, a date
 * range. Gilt on light, the lighter gold on ink, and `dim` — the quiet cream
 * step — for a status that should not compete with the name (an archived
 * show).
 */
export function CardEyebrow({
  children,
  tone = "light",
  dim = false,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dim?: boolean;
}) {
  return (
    <p
      className={cx(
        "text-[11px] uppercase tracking-[0.2em]",
        dim
          ? tone === "dark"
            ? "text-cream/55"
            : "text-muted"
          : tone === "dark"
            ? "text-gilt-300"
            : "text-gilt-500",
      )}
    >
      {children}
    </p>
  );
}

/**
 * The name — the loudest thing on the card, and the link when the card has a
 * page of its own. The link's `after` overlay is what makes the picture and the
 * caption one target; any other anchor in the card (tickets, maps, a photo
 * credit) lifts above it with `z-20`.
 *
 * The hover colour is part of the link, not the heading, so a card that is not
 * clickable (a film, which has no route) does not tint its title and promise
 * something it can't do.
 */
export function CardTitle({
  children,
  href,
  label,
  tone = "light",
}: {
  children: React.ReactNode;
  href?: string;
  label?: string;
  tone?: Tone;
}) {
  return (
    <h3 className="line-clamp-2 font-display text-lg leading-snug">
      {href ? (
        <Link
          href={href}
          aria-label={label}
          /* `card-title-link` is only a marker: globals.css clears this link's
             own ring (the ring belongs to the card now) and `focusRing` /
             `photoZoom` above key off it. */
          className={cx(
            "card-title-link transition",
            tone === "dark"
              ? "group-hover:text-gilt-300 focus-visible:text-gilt-300"
              : "group-hover:text-alert focus-visible:text-alert",
            "after:absolute after:inset-0 after:rounded-2xl",
          )}
        >
          {children}
        </Link>
      ) : (
        children
      )}
    </h3>
  );
}

/**
 * One secondary line under the name: a tagline, a venue, the artists. `accent`
 * is for a line that carries information rather than description — the names on
 * a show bill — and takes the same gold as the eyebrow.
 */
export function CardLine({
  children,
  tone = "light",
  accent = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  accent?: boolean;
  className?: string;
}) {
  return (
    <p
      className={cx(
        "line-clamp-1 text-xs",
        accent
          ? tone === "dark"
            ? "text-gilt-300"
            : "text-gilt-500"
          : tone === "dark"
            ? "text-cream/70"
            : "text-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

/**
 * The descriptive line, clamped to two lines. Two, not three: a grid of cards
 * with three-line notes stops being a grid and becomes four columns of text.
 */
export function CardNote({
  children,
  tone = "light",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p
      className={cx(
        "line-clamp-2 pt-2 text-xs leading-relaxed",
        tone === "dark" ? "text-cream/55" : "text-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

/**
 * The card's one call to action, as a text link rather than a gold pill —
 * the sections set their links this way, so a card's line reads as more of the
 * page and less of a button.
 *
 * Without an `href` it renders as plain text (a label that repeats the card's
 * own destination, as on a dish); with one it is a real link, lifted above the
 * title's overlay so it stays separately tappable.
 */
export function CardAction({
  children,
  href,
  external = true,
  tone = "light",
  arrow,
  className,
}: {
  children: React.ReactNode;
  href?: string;
  external?: boolean;
  tone?: Tone;
  arrow?: string;
  className?: string;
}) {
  const classes = cx(
    "relative z-20 mt-2 inline-flex items-center gap-1 self-start text-xs underline-offset-4",
    tone === "dark" ? "text-gilt-300" : "text-alert",
    className,
  );
  const glyph = arrow ?? (external ? "↗" : "→");
  const content = (
    <>
      {children} <span aria-hidden>{glyph}</span>
    </>
  );

  if (!href) {
    return (
      <p className={cx(classes, "transition group-hover:underline")}>{content}</p>
    );
  }

  if (!external) {
    return (
      <Link
        href={href}
        className={cx(classes, hitAreaBelow, "hover:underline")}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cx(classes, hitAreaBelow, "hover:underline")}
    >
      {content}
    </a>
  );
}
