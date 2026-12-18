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
} from "../../lib/movies";
import { allPlaces, getPlace } from "../../lib/place";
import { imageSrcSet, imageUrl, movieCover, movieEventCover } from "../../lib/media";
import { longDate, todayInLagos } from "../../lib/schedule";
import { SITE_URL } from "../../lib/site";
import curated from "../../data/movies-curated.json";

const CURATED_LABEL =
  "Films in Nigerian cinemas — curated watch list";
const CURATED_NOTE =
  "This is not a box-office ranking. It is a short, edited list of films currently in Nigerian cinemas or closely announced. Each entry is tied to a reachable cinema or distributor page.";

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
  },
};

const LAGOS_CINEMA_IDS = [
  "ebonylife-cinemas",
  "silverbird-galleria",
  "ozone-cinemas",
  "purple-maryland",
  "dream-park",
];

function cinemaTag(cinemaId: string) {
  const place = getPlace(cinemaId);
  if (!place) return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-ink/[0.06] px-2.5 py-0.5 text-[11px] text-ink"
    >
      <span className="text-gilt-500" aria-hidden>
        ●
      </span>
      {place.name}
    </span>
  );
}

function MovieCard({ movie, today }: { movie: import("../../lib/movies").MovieEvent; today: string }) {
  const lagosCinemas = screeningAtLagosCinemas(movie);
  const nowShowing =
    movie.date <= today && (movie.endDate ?? movie.date) >= today;
  const comingSoon = movie.date > today;

  return (
    <Card id={movie.id}>
      <CardMedia>
        {movieEventCover(movie) && (
          <>
            <img
              src={movieEventCover(movie).src}
              alt={movieEventCover(movie).alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span
              className="absolute right-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow-[0_1px_2px_rgba(23,16,11,0.18)]"
            >
              {nowShowing ? "Now showing" : comingSoon ? "Coming soon" : "Finished"}
            </span>
          </>
        )}
        {!movieEventCover(movie) && (
          <>
            <CardArtwork date={movie.date} left="In Nigerian cinemas" />
            <span
              className="absolute right-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium text-ink shadow-[0_1px_2px_rgba(23,16,11,0.18)]"
            >
              {nowShowing ? "Now showing" : comingSoon ? "Coming soon" : "Finished"}
            </span>
          </>
        )}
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
        <span
          className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-medium tracking-[0.1em] text-ink shadow-[0_1px_2px_rgba(23,16,11,0.18)]"
        >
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

function CuratedCard({ movie }: { movie: import("../../lib/media").CuratedMovieEntry }) {
  return (
    <Card id={movie.id}>
      <CardMedia aspect="3/4" className="bg-ink">
        {movieCover(movie) && (
          <img
            src={movieCover(movie).src}
            alt={movieCover(movie).alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain"
          />
        )}
        {!movieCover(movie) && (
          <CardArtwork
            date={curated.updatedAt.slice(0, 10)}
            left="Curated watch list"
          />
        )}
      </CardMedia>

      <CardCaption>
        <CardTitle>{movie.title}</CardTitle>

        {movie.note ? <CardNote>{movie.note}</CardNote> : null}

        {movie.playFrom && (
          <CardLine>
            Playing from {new Date(movie.playFrom).toLocaleDateString(
              "en-GB",
              { day: "numeric", month: "short", year: "numeric" },
            )}
          </CardLine>
        )}

        {movie.where && <CardLine>{movie.where}</CardLine>}

        {movie.sourceName && movie.sourceUrl && (
          <a
            href={movie.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-[11px] text-gilt-500 underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
          >
            {movie.sourceName}
          </a>
        )}

        {movie.coverCredit && movie.coverCreditUrl && (
          <a
            href={movie.coverCreditUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block text-[11px] text-muted underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
          >
            Poster: {movie.coverCredit}
          </a>
        )}
      </CardCaption>
    </Card>
  );
}

export default function MoviesPage() {
  const today = todayInLagos();
  const nowShowing = movieEvents.filter(
    (m) => m.date <= today && (m.endDate ?? m.date) >= today,
  );
  const comingSoon = movieEvents.filter((m) => m.date > today);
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
          <Link
            href="/"
            className={`relative transition hover:text-ink ${hitArea}`}
          >
            ← Èkó Season
          </Link>
          <Link
            href="/shows"
            className={`relative transition hover:text-ink ${hitArea}`}
          >
            Big shows
          </Link>
        </nav>

        <header className="mt-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-gilt-500">
            Screen time
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            Movies in Lagos
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            What's on in Nigerian cinemas now and what's coming next — Nollywood
            releases, where to watch them, and the Lagos cinemas worth choosing.
            Updated from cinema listings and release trackers.
          </p>
        </header>

        {curated.entries.length > 0 && (
          <section className="mt-12 border-t border-ink/10 pt-10">
            <h2 className="font-display text-2xl">{CURATED_LABEL}</h2>
            <p className="mt-2 text-sm text-muted">{CURATED_NOTE}</p>
            <CardGrid className="mt-5">
              {curated.entries.map((movie) => (
                <CuratedCard key={movie.id} movie={movie} />
              ))}
            </CardGrid>
          </section>
        )}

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
              Scheduled releases — dates are what the distributor announced, so
              confirm on the cinema page before you travel.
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
              The Lagos cinemas in the guide. EbonyLife and Silverbird Galleria
              are the ones to pick for Nollywood premieres; Ozone is the pick on
              the mainland.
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
              .map(
                (source) =>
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
          and Nollywood release trackers. Showtimes change — check the cinema
          page on the day. Weather not great?{" "}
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
