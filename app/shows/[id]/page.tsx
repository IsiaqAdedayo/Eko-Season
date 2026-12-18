import { hitArea } from "../../../lib/touch-target";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteFooter } from "../../../components/site-footer";
import { JsonLd } from "../../../components/json-ld";
import { ShareActions } from "../../../components/share-actions";
import { ReportLink } from "../../../components/report-link";
import { imageUrl, photoCredit, venuePhotos, galleryAltText, showFallbackAlt } from "../../../lib/media";
import {
  availabilityLabel,
  dateRange,
  naira,
  priceLabel,
  showEvents,
  timeLabel,
  venueLabel,
  venueName,
} from "../../../lib/shows";
import { getPlace, type Place } from "../../../lib/place";
import { SITE_URL, SOCIAL_IMAGE } from "../../../lib/site";
import { calendarHref } from "../../../lib/ics";
import type { ShowEvent } from "../../../lib/shows";

type Props = { params: Promise<{ id: string }> };

type VenueLinkShow = Pick<ShowEvent, "venue"> & { venueId?: string };

function placeLink(show: VenueLinkShow) {
  if (!show.venueId) return venueLabel(show as ShowEvent);
  const place = getPlace(show.venueId);
  if (!place) return venueLabel(show as ShowEvent);
  return (
    <Link
      href={`/places/${place.id}`}
      className="text-ink hover:text-ink/80"
      aria-label={`${place.name}, ${place.area}`}
    >
      {place.name}
    </Link>
  );
}


export default async function ShowPage({ params }: Props) {
  const { id } = await params;
  const show = showEvents.find((s) => s.id === id);
  if (!show) notFound();

  const showTickets: any[] = (show as any).tickets ?? [];
  const leadImage: string | undefined = (show as any).leadImage;
  const showPhotos: string[] = (show as any).photos ?? [];
  const gallery = [
    ...(leadImage ? [imageUrl(String(leadImage))] : []),
    ...showPhotos.map((p: string) => imageUrl(p)),
  ];
  // A show with no photography at all still needs a lead image to render.
  if (gallery.length === 0) gallery.push(SOCIAL_IMAGE);
  const credits = venuePhotos(gallery)
    .map(photoCredit)
    .filter((credit): credit is NonNullable<typeof credit> => Boolean(credit));
  const leadCredit = photoCredit(gallery[0]);
  const leadAlt = galleryAltText(gallery[0]);

  const moreHtml = showPhotos.length > 1 ? (
    <>
      <p className="mt-3 text-[11px] text-muted uppercase tracking-[0.2em]">
        More {show.title?.split('(')[0]}
      </p>
      <div className="mt-2 grid grid-cols-3 gap-3">
        {showPhotos.slice(1).map((photog: string) => {
          const credit = photoCredit(photog);
          return (
            <figure key={photog} className="overflow-hidden rounded-2xl">
              <img
                src={imageUrl(photog)}
                alt={showFallbackAlt(show.title, photog)}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              {credit && (
                <figcaption className="mt-1 text-[10px] text-muted">
                  {credit.author} ({credit.license})
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </>
  ) : null;

  // schema.org wants a full timestamp. A show whose source published a clock
  // time should say so here, not send a bare date that reads as midnight to a
  // search engine. Lagos is UTC+1 all year, with no daylight saving.
  const stamp = (date: string, clock?: string | null) =>
    clock ? `${date}T${clock}:00+01:00` : date;
  const startDate = stamp(show.date, show.startTime);
  // An end clock only pairs with a real end date (a night that runs to 03:00
  // ends on the next day); without one, the date stays a date.
  const endDate = show.endDate
    ? stamp(show.endDate, show.endTime)
    : stamp(show.date, show.startTime && show.endTime && show.endTime > show.startTime ? show.endTime : null);
  const time = timeLabel(show);
  const availability = availabilityLabel(show);

  return (
    <main className="min-h-screen bg-cream">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Event",
          name: show.title,
          startDate,
          endDate,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          description:
            show.note ??
            (venueName(show)
              ? `${show.title} at ${venueName(show)}, Lagos.`
              : `${show.title} in Lagos — the venue has not been announced.`),
          url: `${SITE_URL}/shows/${show.id}`,
          image: gallery.slice(0, 3),
          location: {
            "@type": "Place",
            name: venueLabel(show),
            address: {
              "@type": "PostalAddress",
              addressLocality: show.area ?? show.city,
              addressRegion: "Lagos",
              addressCountry: "NG",
            },
          },
          ...(show.priceFrom != null
            ? {
                offers: {
                  "@type": "Offer",
                  price: show.priceFrom,
                  priceCurrency: show.currency,
                  availability: "https://schema.org/InStock",
                  url: show.ticketUrl ?? `${SITE_URL}/shows/${show.id}`,
                },
              }
            : {}),
        }}
      />
      <div className="mx-auto max-w-3xl px-6 pb-16 pt-8 sm:px-10">
        <nav className="flex items-center text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className={`relative transition hover:text-ink ${hitArea}`}>
            Ekó Season
          </Link>
          <span aria-hidden className="text-muted">
            /
          </span>
          <Link href="/shows" className={`relative transition hover:text-ink ${hitArea}`}>
            Shows
          </Link>
          <span aria-hidden className="text-muted">
            /
          </span>
          {/* The page's own name sits in ink, the trail in muted: white on the
              cream page was cream on cream and almost unreadable. */}
          <span className="text-ink">{show.title}</span>
        </nav>

        <div className="mt-6 flex flex-col items-start gap-2 sm:mt-8 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-4xl text-ink sm:text-5xl">
              {show.title}
            </h1>
            {/* Venue and area are not always published, so the line is built
                from what exists — a missing part drops out, not its separator. */}
            <p className="mt-2 text-sm text-muted">
              {[
                dateRange(show),
                time ? `Starts ${time}` : null,
                placeLink(show),
                show.area,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        <div className="mt-8 relative overflow-hidden rounded-2xl">
          <div className="aspect-[16/9]">
            <img
              src={gallery[0]}
              alt={showFallbackAlt(show.title, gallery[0]) ?? show.title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {moreHtml}

        <p className="mt-2 text-[11px] text-muted">
          {leadCredit?.venue
            ? `Photography: ${leadCredit.author} (${leadCredit.license}) - ${leadCredit.source ?? "Wikimedia Commons"}. More on the page below.`
            : show.leadImage
              ? "Event artwork from the organiser's listing - not a photograph of the venue."
              : "Illustrative photography - not the venue itself."}
          {credits.length > 0 &&
            " " + `More from ${leadCredit?.source ?? "Wikimedia Commons"}: ${credits.map((credit) => credit.author + " (" + credit.license + ")").join(", ")}.`}
        </p>

        {availability && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="rounded-full border border-ink/15 px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-ink/70">
              {availability}
            </span>
          </div>
        )}

        {/* Price and ticket tiers, when the source published them. */}
        {(show.priceFrom != null || show.tiers.length > 0) && (
          <div className="mt-6 border-t border-ink/10 pt-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
              Price
            </p>
            <p className="mt-1 text-sm text-ink">{priceLabel(show)}</p>
            {show.tiers.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm text-ink/80">
                {show.tiers.map((tier) => (
                  <li key={tier.name} className="flex justify-between gap-4">
                    <span className={tier.soldOut ? "line-through" : ""}>
                      {tier.name.trim()}
                    </span>
                    <span className="font-medium">{naira(tier.price)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">When</span>
            <p className="text-sm">
              {[dateRange(show), time ? `Starts ${time}` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Learn more</span>
            <p className="text-sm">{show.note ?? 'No description.'}</p>
          </div>
        </div>

        {showTickets.length > 0 && (
          <div className="mt-6 border-t border-ink/10 pt-6">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Tickets</span>
            <ul className="mt-3 list-disc list-inside text-[14px] text-alert">
              {showTickets.map((ticket: any) => (
                <li key={ticket.id}>
                  <a
                    href={ticket.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-left no-underline text-alert transition hover:underline"
                  >
                    {ticket.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 border-t border-ink/10 pt-6">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Report a problem</span>
          <p className="mt-2 text-sm">
            <ReportLink
              page={`/shows/${show.id}`}
              row={show.id}
              label={show.title}
              kind="show"
            />
          </p>

          <span className="mt-3 block text-[11px] uppercase tracking-[0.2em] text-muted">Share &amp; save</span>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ShareActions
              path={`/shows/${show.id}`}
              message={`${show.title} — ${dateRange(show)}${venueName(show) ? ` at ${venueName(show)}` : " in Lagos"}`}
            />
            <a
              href={calendarHref([show.id])}
              className="rounded-full border border-ink/15 px-5 py-3 text-sm font-medium text-ink transition hover:border-ink/40"
            >
              Add to calendar (.ics)
            </a>
          </div>
        </div>

      </div>

      <div className="mt-auto pt-16">
        <SiteFooter />
      </div>
    </main>
  );
}
