import Link from "next/link";
import { sections } from "../data/sections";
import { hitArea } from "../lib/touch-target";
import { CardArtwork } from "./card-artwork";
import { imageUrl } from "../lib/media";
import { ShortlistButton } from "./shortlist";
import {
  Card,
  CardAction,
  CardCaption,
  CardEyebrow,
  CardGrid,
  CardLine,
  CardMedia,
  CardNote,
  CardTitle,
  photoZoom,
} from "./card";
import { upcomingShows } from "../lib/season";
import {
  availabilityLabel,
  dateRange,
  naira,
  priceLabel,
  showEvents,
  showsImportedAt,
  showsUpdatedAt,
  timeLabel,
  whereLabel,
  type ShowEvent,
} from "../lib/shows";

function nightsOf(event: ShowEvent) {
  if (!event.endDate || event.endDate === event.date) return 1;
  const start = Date.parse(`${event.date}T12:00:00Z`);
  const end = Date.parse(`${event.endDate}T12:00:00Z`);
  return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
}

export function ShowCard({
  event,
  archived = false,
}: {
  event: ShowEvent;
  archived?: boolean;
}) {
  const artists = event.artists ?? [];
  const nights = nightsOf(event);
  const availability = availabilityLabel(event);
  const time = timeLabel(event);

  return (
    /* Same card as a place: no panel, no border, no lift. The artwork sits on
       the section's own ink ground, the words sit under it, and the only
       movement on hover is the artwork's slow zoom. */
    <Card>
      {/* A poster when the organiser published one, and the drawn date panel
          when they did not. The drawn panel gets no hover zoom: scaling it
          would zoom the date rather than a photograph. */}
      <CardMedia>
        {event.leadImage ? (
          <img
            src={imageUrl(event.leadImage, 900, 675)}
            /* The title sits right below the picture, so repeating it here
               would only make a screen reader say it twice. */
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover ${photoZoom}`}
          />
        ) : (
          <CardArtwork
            date={event.date}
            left={nights > 1 ? `${nights} nights` : "One night"}
            right={event.area ?? "Lagos"}
          />
        )}

        <ShortlistButton
          kind="show"
          id={event.id}
          name={event.title}
          tone="dark"
          className="absolute right-3 top-3 z-20 ring-1 ring-cream/30"
        />
      </CardMedia>

      <CardCaption>
        {/* The drawn panel already carries the night. A poster does not: it
            may print a different date, or none, so the date we hold is printed
            under it. */}
        {(nights > 1 || event.leadImage) && (
          <CardEyebrow tone="dark">{dateRange(event)}</CardEyebrow>
        )}
        {archived && (
          <CardEyebrow tone="dark" dim>
            Archive
          </CardEyebrow>
        )}

        {/* The title's inset overlay is what makes the whole card tappable; the
            ticket anchor below sits above it and stays separately clickable. */}
        <CardTitle
          tone="dark"
          href={`/shows/${event.id}`}
          label={`${event.title} — full details`}
        >
          {event.title}
        </CardTitle>

        {artists.length > 0 && (
          <CardLine tone="dark" accent>
            {artists.slice(0, 3).join(" · ")}
            {artists.length > 3 ? " + more" : ""}
          </CardLine>
        )}

        <CardNote tone="dark">{whereLabel(event)}</CardNote>

        {time && (
          <p className="text-[11px] text-cream/70">Starts {time}</p>
        )}

        <p className="mt-2 text-sm font-medium">{priceLabel(event)}</p>

        {availability && (
          <p className="text-[10px] uppercase tracking-[0.14em] text-gilt-300">
            {availability}
          </p>
        )}

        {event.tiers.length > 0 && (
          <ul className="mt-1 space-y-1 text-[11px] text-cream/55">
            {event.tiers.slice(0, 3).map((tier) => (
              <li key={tier.name} className="flex justify-between gap-4">
                <span className={tier.soldOut ? "line-through" : ""}>
                  {tier.name.trim()}
                </span>
                <span>{naira(tier.price)}</span>
              </li>
            ))}
          </ul>
        )}

        {archived ? (
          <p className="mt-2 text-[11px] text-cream/55">
            This show has finished. Details are kept for reference.
          </p>
        ) : event.ticketUrl && event.ticketStatus !== "dead" ? (
          <CardAction tone="dark" href={event.ticketUrl}>
            Tickets
          </CardAction>
        ) : (
          <p className="mt-2 text-[11px] text-cream/55">
            {event.ticketStatus === "dead"
              ? "Ticket link is down — check the show page."
              : "Ticket link not announced yet."}
          </p>
        )}
      </CardCaption>
    </Card>
  );
}

export function BigShows({
  events = upcomingShows(),
  pagination,
  archived = false,
}: {
  events?: ShowEvent[];
  pagination?: React.ReactNode;
  /** Past shows kept for reference; ticket links would be misleading. */
  archived?: boolean;
} = {}) {
  return (
    <section id="shows" className="bg-ink px-6 py-20 text-cream sm:px-10 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gilt-300">
              {sections.shows.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              {sections.shows.title}
            </h2>
          </div>
          <div className="max-w-sm">
            <p className="text-sm leading-relaxed text-cream/55">
              The show calendar, refreshed automatically from the festival and
              ticket pages. Prices are face value before booking fees.
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
              <Link
                href="/tonight"
                className={`relative inline-flex items-center gap-2 text-gilt-300 underline-offset-4 hover:underline ${hitArea}`}
              >
                What&rsquo;s on tonight
                <span aria-hidden>→</span>
              </Link>
              <Link
                href="/tonight#parties"
                className={`relative inline-flex items-center gap-2 text-cream/70 underline-offset-4 hover:text-cream hover:underline ${hitArea}`}
              >
                Parties and raves
                <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>

        {events.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-cream/15 bg-cream/[0.04] p-6">
            <p className="font-display text-xl">No shows announced yet</p>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-cream/70">
              The calendar fills up as venues publish their line-ups, usually a
              few months ahead. Nothing is invented between announcements — what is
              still open all year is below: where to eat, where to go and how to
              get around.
            </p>
            <Link
              href="/places"
              className="mt-4 inline-flex items-center gap-2 text-xs text-gilt-300 underline-offset-4 hover:underline"
            >
              Places that are open now <span aria-hidden>→</span>
            </Link>
          </div>
        ) : (
          <CardGrid className="mt-10">
            {events.map((event) => (
              <ShowCard key={event.id} event={event} archived={archived} />
            ))}
          </CardGrid>
        )}

        <p className="mt-8 text-[11px] text-cream/55">
          Ticket feeds last read{" "}
          {new Date(showsUpdatedAt).toLocaleDateString("en-GB")}
          {showsImportedAt
            ? ` · Detty December calendar added ${new Date(
                showsImportedAt,
              ).toLocaleDateString("en-GB")}`
            : ""}{" "}
          · {showEvents.length} shows tracked. Confirm on the ticket page before
          paying.
        </p>

        {pagination}
      </div>
    </section>
  );
}
