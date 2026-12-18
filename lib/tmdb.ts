/**
 * Small TMDB helper for one film.
 *
 * Only resolves a poster URL from TMDB by exact title match.
 * It does not store or ship anything to the page — that stays in the curated
 * data file, and the cover rule in lib/media.ts still keeps cards coverless
 * until the verifier confirms the cover.
 */

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

export type TmdbPoster = {
  url: string | null;
  title: string | null;
  releaseYear: number | null;
  tmdbId: string | null;
  note: string | null;
};

type TmdbAuth = {
  apiKey?: string;
  headers: Record<string, string>;
};

function tmdbAuth(): TmdbAuth | null {
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
  if (token) {
    return { headers: { Authorization: `Bearer ${token}` } };
  }

  const key = process.env.TMDB_API_KEY;
  if (key) {
    return { apiKey: key, headers: {} };
  }

  return null;
}

function tmdbUrl(path: string, params: URLSearchParams, auth: TmdbAuth): string {
  const query = new URLSearchParams(params);
  if (auth.apiKey) query.set("api_key", auth.apiKey);
  return `${TMDB_BASE}${path}?${query}`;
}

export async function tmdbPoster(title: string, year?: number): Promise<TmdbPoster> {
  const auth = tmdbAuth();
  if (!auth) {
    return {
      url: null,
      title: null,
      releaseYear: null,
      tmdbId: null,
      note: "TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN is not set",
    };
  }

  // Search first to find the TMDB id, then load the poster from the movie record.
  const search = await searchTmdb(title, year, auth);
  if (!search) {
    return {
      url: null,
      title: null,
      releaseYear: null,
      tmdbId: null,
      note: "TMDB search returned no usable match",
    };
  }

  const poster = await tmdbPosterByTmdbId(search.id, auth);
  if (!poster) {
    return {
      url: null,
      title: search.title,
      releaseYear: search.releaseYear,
      tmdbId: String(search.id),
      note: "TMDB matched the film but returned no poster",
    };
  }

  return poster;
}

async function searchTmdb(
  title: string,
  year: number | undefined,
  auth: TmdbAuth,
): Promise<{ id: number; title: string; releaseYear: number | null } | null> {
  const path = new URLSearchParams([
    ["query", title],
    ["language", "en-US"],
    ["page", "1"],
  ]);
  if (year) path.set("primary_release_year", String(year));

  const res = await fetch(tmdbUrl("/search/movie", path, auth), {
    headers: auth.headers,
  });

  if (!res.ok) {
    return null;
  }

  const body = (await res.json()) as {
    results?: Array<{
      id: number;
      title?: string;
      original_title?: string;
      release_date?: string;
    }>;
  };

  const results = body.results ?? [];
  const asSearchResult = (r: { id: number; title?: string; original_title?: string; release_date?: string }) => ({
    id: r.id,
    title: r.title ?? r.original_title ?? "",
    releaseYear: r.release_date ? Number(r.release_date.slice(0, 4)) : null,
  });

  const wanted = title.trim().toLowerCase();

  const exact = results
    .map(asSearchResult)
    .filter((r) => r.title.trim().toLowerCase() === wanted)
    .filter((r) => (year ? r.releaseYear === year : true))
    .sort((a, b) => {
      if (a.releaseYear && b.releaseYear) return b.releaseYear - a.releaseYear;
      if (a.releaseYear) return -1;
      if (b.releaseYear) return 1;
      return 0;
    });

  return exact[0] ?? null;
}

async function tmdbPosterByTmdbId(id: number, auth: TmdbAuth): Promise<TmdbPoster | null> {
  const path = new URLSearchParams([
    ["language", "en-US"],
  ]);

  const res = await fetch(tmdbUrl(`/movie/${id}`, path, auth), {
    headers: auth.headers,
  });

  if (!res.ok) {
    return null;
  }

  const body = (await res.json()) as { title?: string; release_date?: string; poster_path?: string | null };
  if (!body.title) return null;

  const releaseYear = body.release_date ? Number(body.release_date.slice(0, 4)) : null;
  const posterPath = body.poster_path ?? null;
  const url = posterPath ? `${TMDB_IMAGE_BASE}${posterPath}` : null;

  return {
    url,
    title: body.title,
    releaseYear,
    tmdbId: String(id),
    note: url ? null : "TMDB matched the film but returned no poster",
  };
}
