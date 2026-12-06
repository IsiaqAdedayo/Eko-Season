import { hitArea } from "../../lib/touch-target";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "../../components/site-footer";
import { CardArtwork } from "../../components/card-artwork";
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
} from "../../components/card";
import { DataStamp } from "../../components/data-stamp";
import { SeasonNotice } from "../../components/season-notice";
import { JsonLd } from "../../components/json-ld";
import {
  movieEvents,
  movieSourceHealth,
  screeningAtLagosCinemas,
  type MovieEvent,
} from "../../lib/movies";import { allPlaces, getPlace } from "../../lib/place";
import { imageSrcSet, imageUrl } from "../../lib/media";import { longDate, todayInLagos } from "../../lib/schedule";
import { SITE_URL } from "../../lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Movies in Lagos — Èkó Season",
  description:
    "Nollywood and cinema releases screening in Lagos, with venues, release dates and ticket links.",
  alternates: { canonical: "/movies" },
  openGraph: {
    type: "website",
    siteName: "Èkó Season",
    url: "/movies",
    title: "Movies in Lagos",
    description:
      "What's in Nigerian cinemas now and what's coming — Nollywood releases, venues and where to buy tickets.",
    // The social card is app/movies/opengraph-image.tsx.
  },
};

const LAGOS_CINEMA_IDS = ["ebonylife-cinemas", "silverbird-galleria", "ozone-cinemas", "purple-maryland", "dream-park"];

function cinemaTag(cinemaId: string) {
  const place = getPlace(cinemaId);
  if (!place) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink/[0.06] px-2.5 py-0.5 text-[11px] text-ink">
      <span className="text-gilt-500" aria-hidden>●</span>
      {place.name}
    </span>
  );
}

function MovieCard({ movie, today }: { movie: MovieEvent; today: string }) {
  const lagosCinemas = screeningAtLagosCinemas(movie);
  // Running dates end: a film that opened in November is not "now showing"
  // in February just because its start date is in the past.
  const nowShowing =
    movie.date <= today && (movie.endDate ?? movie.date) >= today;
  const comingSoon = movie.date > today;

  return (
    // Films are addressable by anchor on this page, not as their own route: the
    // slate is four titles of title + date + cinemas, rebuilt every month, so a
    // page per film would be thin, duplicated, and churn its URL monthly. The
    // title is therefore not a link — a card that cannot go anywhere should not
    // tint on hover like the ones that can.
    <Card id={movie.id}>
      {/* Every card opens with artwork, so the grid stays image-led like the
          places and dishes grids. No hover zoom: this panel is drawn from type,
          not a photograph. */}
      <CardMedia>
        <CardArtwork date={movie.date} left="In Nigerian cinemas" />
        {/* The band already carries the date, so the chip only states status. */}
        <span className="absolute right-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow-[0_1px_2px_rgba(23,16,11,0.18)]">
          {nowShowing ? "Now showing" : comingSoon ? "Coming soon" : "Finished"}
        </span>
      </CardMedia>

      <CardCaption>
        <CardTitle>{movie.title}</CardTitle>

        {movie.note ? <CardNote>{movie.note}</CardNote> : null}

        <div className="mt-1 flex flex-wrap gap-1.5">
          {lagosCinemas.map((id) => {
            const tag = cinemaTag(id);
            return tag ? <span key={id}>{tag}</span> : null;
          })}
          {lagosCinemas.length === 0 && movie.cinemas.length > 0 && (
            <CardLine>
              Screening at {movie.cinemas[0].name}
              {movie.cinemas[0].area ? `, ${movie.cinemas[0].area}` : ""}
              {movie.cinemas.length > 1
                ? ` +${movie.cinemas.length - 1} more`
                : ""}
            </CardLine>
          )}
        </div>

        {movie.cinemas.length > 0 && movie.cinemas[0].url ? (
          <CardAction href={movie.cinemas[0].url}>Check showtimes</CardAction>
        ) : null}
      </CardCaption>
    </Card>
  );
}

function BestCinemaCard({ place }: { place: (typeof allPlaces)[0] }) {
  return (
    // A place card for the cinema: same photograph-on-the-ground treatment as
    // every other grid. The title carries the card's one link, and "Open in
    // Maps" lifts above that overlay so both destinations stay tappable.
    <Card>
      <CardMedia ground="sand">
        <img
          src={imageUrl(place.gallery[0], 900)}
          srcSet={imageSrcSet(place.gallery[0])}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          alt={place.name}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover object-[50%_42%] ${photoZoom}`}
        />
        <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium tracking-[0.1em] text-ink shadow-[0_1px_2px_rgba(23,16,11,0.18)]">
          {place.price}
        </span>
      </CardMedia>

      <CardCaption>
        <CardEyebrow>{place.area}</CardEyebrow>

        <CardTitle
          href={`/places/${place.id}`}
          label={`${place.name}, ${place.area}`}
        >
          {place.name}
        </CardTitle>

        <CardLine>{place.tagline}</CardLine>

        <CardNote>{place.note}</CardNote>

        <CardAction
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.address ?? place.name)}`}
        >
          Open in Maps
        </CardAction>
      </CardCaption>
    </Card>
  );
}

export default function MoviesPage() {
  // "Now showing" is a fact about today, not about the day this file changed.
  const today = todayInLagos();
  const nowShowing = movieEvents.filter(
    (m) => m.date <= today && (m.endDate ?? m.date) >= today,
  );
  const comingSoon = movieEvents.filter((m) => m.date > today);
  // The newest date on file (a release, or the end of a run), so an empty list
  // can say when it stopped instead of implying nothing plays anywhere.
  const lastDateOnFile = movieEvents
    .map((m) => m.endDate ?? m.date)
    .sort()
    .at(-1);
  const lagosCinemas = allPlaces.filter((p) => LAGOS_CINEMA_IDS.includes(p.id));

  return (
    <main className="bg-cream text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Movies in Lagos",
          numberOfItems: movieEvents.length,
          itemListElement: movieEvents.map((movie, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Movie",
              name: movie.title,
              datePublished: movie.date,
              url: `${SITE_URL}/movies#${movie.id}`,
              ...(movie.note ? { description: movie.note } : {}),
            },
          })),
        }}
      />
      <div className="mx-auto max-w-7xl px-6 pt-8 sm:px-10">
        <nav className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className={`relative transition hover:text-ink ${hitArea}`}>
            ← Èkó Season
          </Link>
          <Link href="/shows" className={`relative transition hover:text-ink ${hitArea}`}>
            Big shows
          </Link>
        </nav>

        <header className="mt-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-gilt-500">Screen time</p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            Movies in Lagos
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            What's on in Nigerian cinemas now and what's coming next — Nollywood releases, where to watch them,
            and the Lagos cinemas worth choosing. Updated from cinema listings and release trackers.
          </p>
        </header>

        <SeasonNotice className="mt-8" />

        {nowShowing.length === 0 && comingSoon.length === 0 && (
          <div className="mt-10 rounded-2xl border border-ember/30 bg-ember/5 p-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gilt-500">
              {lastDateOnFile ? "Release slate ended" : "No release dates yet"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              {lastDateOnFile ? (
                <>
                  The latest date on file was {longDate(lastDateOnFile)}.
                  The next month&rsquo;s slate has not been published yet, so
                  this is not a list of what is in cinemas now — check a
                  cinema&rsquo;s own schedule before travelling.
                </>
              ) : (
                <>
                  Release dates are added from the distributors&rsquo; own
                  announcements. Check a cinema&rsquo;s own schedule before
                  travelling.
                </>
              )}
            </p>
          </div>
        )}

        {nowShowing.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl">Now in cinemas</h2>
            <p className="mt-2 text-sm text-muted">
              These are already playing in Lagos or opening this week.
            </p>
            <CardGrid className="mt-5">
              {nowShowing.map((movie) => (
                <MovieCard key={movie.id} movie={movie} today={today} />
              ))}
            </CardGrid>
          </section>
        )}

        {comingSoon.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl">Coming to cinemas</h2>
            <p className="mt-2 text-sm text-muted">
              Scheduled releases — dates are what the distributor announced, so confirm on the cinema page before you travel.
            </p>
            <CardGrid className="mt-5">
              {comingSoon.map((movie) => (
                <MovieCard key={movie.id} movie={movie} today={today} />
              ))}
            </CardGrid>
          </section>
        )}

        {lagosCinemas.length > 0 && (
          <section className="mt-16 border-t border-ink/10 pt-10">
            <h2 className="font-display text-2xl">Best cinemas in Lagos</h2>
            <p className="mt-2 text-sm text-muted">
              The Lagos cinemas in the guide. EbonyLife and Silverbird Galleria are the ones to pick for Nollywood premieres;
              Ozone is the pick on the mainland.
            </p>
            <CardGrid className="mt-5">
              {lagosCinemas.map((place) => (
                <BestCinemaCard key={place.id} place={place} />
              ))}
            </CardGrid>
          </section>
        )}

        <DataStamp kind="movies" className="mt-10" />

        {movieSourceHealth.length > 0 && (
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Sources on the last run:{" "}
            {movieSourceHealth
              .map((source) =>
                source.ok
                  ? `${source.name} (${source.films} film${source.films === 1 ? "" : "s"})`
                  : `${source.name} (unreachable)`,
              )
              .join(" · ")}
            .
          </p>
        )}

        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          Release dates and cinema line-ups from{" "}
          <a
            href="https://silverbirdcinemas.com/"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
          >
            Silverbird Cinemas
          </a>{" "}
          and Nollywood release trackers. Showtimes change — check the cinema page on the day.
          Weather not great?{" "}
          <Link
            href="/weather"
            className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
          >
            Check the forecast first
          </Link>
          .
        </p>
      </div>

      <div className="mt-auto pt-20">
        <SiteFooter />
      </div>
    </main>
  );
}
