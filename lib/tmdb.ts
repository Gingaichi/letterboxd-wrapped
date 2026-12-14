const TMDB_API_BASE = "https://api.themoviedb.org/3";

const TMDB_API_KEY = process.env.TMDB_API_KEY ?? process.env.NEXT_PUBLIC_TMDB_API_KEY;

if (!TMDB_API_KEY) {
  // In production you might want to throw; here we fail gracefully and log once.
  console.warn("TMDB API key is not configured. TMDB helpers will return null.");
}

export interface TmdbMovieSearchResult {
  id: number;
  title: string;
  original_title?: string;
  release_date?: string | null;
}

interface TmdbSearchResponse {
  results: TmdbMovieSearchResult[];
}

export interface TmdbCastMember {
  id: number;
  name: string;
  gender: number | null;
  order: number;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  gender: number | null;
  job: string;
}

export interface TmdbCreditsResponse {
  id: number;
  cast: TmdbCastMember[];
  crew: TmdbCrewMember[];
}

export interface TmdbPersonSearchResult {
  id: number;
  name: string;
  profile_path?: string | null;
}

interface TmdbPersonSearchResponse {
  results: TmdbPersonSearchResult[];
}

const compactTitle = (value: string) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");

const releaseYearOf = (date?: string | null) => {
  if (!date) return NaN;
  const year = parseInt(date.slice(0, 4), 10);
  return Number.isFinite(year) ? year : NaN;
};

async function fetchTmdb(url: string): Promise<Response | null> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const res = await fetch(url, { next: { revalidate: 86400 } });
      if (res.ok || (res.status !== 429 && res.status < 500)) return res;
    } catch {
      // The next attempt covers a dropped request.
    }
    await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
  }
  return null;
}

function pickMovieId(
  results: TmdbMovieSearchResult[],
  title: string,
  year: number,
  requireTitle: boolean
): number | null {
  const wanted = compactTitle(title);
  let bestId: number | null = null;
  let bestScore = -1;

  for (const result of results) {
    if (typeof result.id !== "number") continue;
    const names = [result.title, result.original_title]
      .filter((name): name is string => Boolean(name))
      .map(compactTitle);
    const exact = names.some((name) => name === wanted);
    const loose = names.some((name) => name.length > 0 && (name.includes(wanted) || wanted.includes(name)));
    const filmYear = releaseYearOf(result.release_date);
    const yearClose = Number.isFinite(year) && Number.isFinite(filmYear) && Math.abs(filmYear - year) <= 1;
    const score = (exact ? 4 : loose ? 1 : 0) + (yearClose ? 2 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestId = result.id;
    }
  }

  if (requireTitle) return bestScore >= 4 ? bestId : null;
  if (bestId !== null && bestScore > 0) return bestId;
  const first = results.find((result) => typeof result.id === "number");
  return first?.id ?? null;
}

/**
 * Search TMDb for a movie by title and year.
 * Returns the best-matching movie's ID, or null if none found / on error.
 */
export async function searchMovie(
  title: string,
  year: number,
  options?: { requireTitle?: boolean }
): Promise<number | null> {
  if (!TMDB_API_KEY) return null;

  const query = encodeURIComponent(title.trim());
  const yearParam = Number.isFinite(year) ? `&year=${year}` : "";
  const url = `${TMDB_API_BASE}/search/movie?api_key=${TMDB_API_KEY}&query=${query}${yearParam}`;

  try {
    const res = await fetchTmdb(url);
    if (!res) {
      console.warn("TMDB searchMovie request failed", { title, year });
      return null;
    }
    if (!res.ok) {
      console.warn("TMDB searchMovie request failed", { status: res.status, title, year });
      return null;
    }

    const data = (await res.json()) as TmdbSearchResponse;
    if (!Array.isArray(data.results) || data.results.length === 0) {
      return null;
    }

    return pickMovieId(data.results, title, year, options?.requireTitle === true);
  } catch (error) {
    console.warn("TMDB searchMovie error", { title, year, error });
    return null;
  }
}

/**
 * Search TMDb for a movie and return its poster URL (if available).
 */
export async function searchMovieWithPoster(
  title: string,
  year: number
): Promise<{ id: number | null; posterUrl: string | null }> {
  if (!TMDB_API_KEY) {
    return { id: null, posterUrl: null };
  }

  const query = encodeURIComponent(title.trim());
  const yearParam = Number.isFinite(year) ? `&year=${year}` : "";
  const url = `${TMDB_API_BASE}/search/movie?api_key=${TMDB_API_KEY}&query=${query}${yearParam}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      console.warn("TMDB searchMovieWithPoster request failed", { status: res.status, title, year });
      return { id: null, posterUrl: null };
    }

    const data = (await res.json()) as TmdbSearchResponse;
    if (!Array.isArray(data.results) || data.results.length === 0) {
      return { id: null, posterUrl: null };
    }

    const first = data.results[0];
    const posterPath = (first as any).poster_path as string | null | undefined;
    const posterUrl = posterPath ? `https://image.tmdb.org/t/p/w500${posterPath}` : null;

    return {
      id: typeof first.id === "number" ? first.id : null,
      posterUrl,
    };
  } catch (error) {
    console.warn("TMDB searchMovieWithPoster error", { title, year, error });
    return { id: null, posterUrl: null };
  }
}

/**
 * Fetch movie credits for a given TMDb movie ID.
 * Returns cast and crew, or null on error.
 */
export async function getMovieCredits(movieId: number): Promise<TmdbCreditsResponse | null> {
  if (!TMDB_API_KEY) return null;

  const url = `${TMDB_API_BASE}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}`;

  try {
    const res = await fetchTmdb(url);

    if (!res || !res.ok) {
      console.warn("TMDB getMovieCredits request failed", { status: res?.status, movieId });
      return null;
    }

    const data = (await res.json()) as TmdbCreditsResponse;

    // Basic shape validation
    if (!data || !Array.isArray(data.cast) || !Array.isArray(data.crew)) {
      return null;
    }

    return data;
  } catch (error) {
    console.warn("TMDB getMovieCredits error", { movieId, error });
    return null;
  }
}

/**
 * Primary country for a film: origin country, then the first production country.
 */
export async function getMovieOriginCode(movieId: number): Promise<string | null> {
  if (!TMDB_API_KEY) return null;

  const url = `${TMDB_API_BASE}/movie/${movieId}?api_key=${TMDB_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      console.warn("TMDB getMovieOriginCode request failed", { status: res.status, movieId });
      return null;
    }

    const data = (await res.json()) as {
      origin_country?: string[];
      production_countries?: { iso_3166_1?: string }[];
    };
    const origin = Array.isArray(data.origin_country) ? data.origin_country[0] : null;
    const produced = Array.isArray(data.production_countries) ? data.production_countries[0]?.iso_3166_1 : null;
    const code = (origin || produced || "").trim().toUpperCase();
    return code || null;
  } catch (error) {
    console.warn("TMDB getMovieOriginCode error", { movieId, error });
    return null;
  }
}

export interface MovieDossier {
  voteAverage: number | null;
  voteCount: number;
  genres: string[];
  runtime: number | null;
  originalLanguage: string | null;
  country: string | null;
  collectionId: number | null;
  releaseYear: number | null;
  directors: string[];
}

/**
 * Genres, ratings, language, and directors for one film.
 */
export async function getMovieDossier(movieId: number): Promise<MovieDossier | null> {
  if (!TMDB_API_KEY) return null;

  const url = `${TMDB_API_BASE}/movie/${movieId}?api_key=${TMDB_API_KEY}&append_to_response=credits`;

  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      vote_average?: number;
      vote_count?: number;
      genres?: { name?: string }[];
      runtime?: number | null;
      original_language?: string | null;
      origin_country?: string[];
      production_countries?: { iso_3166_1?: string }[];
      belongs_to_collection?: { id?: number } | null;
      release_date?: string | null;
      credits?: { crew?: { job?: string; name?: string }[] };
    };

    const origin = Array.isArray(data.origin_country) ? data.origin_country[0] : null;
    const produced = data.production_countries?.[0]?.iso_3166_1;
    const year = data.release_date ? parseInt(data.release_date.slice(0, 4), 10) : NaN;
    const directors = (data.credits?.crew ?? [])
      .filter((member) => member.job === "Director" && member.name)
      .map((member) => member.name as string);

    return {
      voteAverage: typeof data.vote_average === "number" ? data.vote_average : null,
      voteCount: typeof data.vote_count === "number" ? data.vote_count : 0,
      genres: (data.genres ?? []).map((genre) => genre.name).filter((name): name is string => Boolean(name)),
      runtime: typeof data.runtime === "number" ? data.runtime : null,
      originalLanguage: data.original_language ?? null,
      country: (origin || produced || "").trim().toUpperCase() || null,
      collectionId: data.belongs_to_collection?.id ?? null,
      releaseYear: Number.isFinite(year) ? year : null,
      directors,
    };
  } catch (error) {
    console.warn("TMDB getMovieDossier error", { movieId, error });
    return null;
  }
}

/**
 * Unique films this person is credited as directing.
 */
export async function countDirectedFilms(personId: number): Promise<number> {
  if (!TMDB_API_KEY) return 0;

  const url = `${TMDB_API_BASE}/person/${personId}/movie_credits?api_key=${TMDB_API_KEY}`;

  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (!res.ok) return 0;
    const data = (await res.json()) as { crew?: { id?: number; job?: string }[] };
    const ids = new Set<number>();
    for (const credit of data.crew ?? []) {
      if (credit.job === "Director" && typeof credit.id === "number") ids.add(credit.id);
    }
    return ids.size;
  } catch {
    return 0;
  }
}

/**
 * Search TMDb for a person by name.
 * Returns basic info including profile path, or null if not found / on error.
 */
export interface DirectedFilm {
  title: string;
  year: number;
}

interface TmdbPersonMovieCredit {
  title?: string;
  original_title?: string;
  release_date?: string | null;
  job?: string;
}

/**
 * Films this person is credited as directing.
 */
export async function getDirectedFilms(personId: number): Promise<DirectedFilm[]> {
  if (!TMDB_API_KEY) return [];

  const url = `${TMDB_API_BASE}/person/${personId}/movie_credits?api_key=${TMDB_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      console.warn("TMDB getDirectedFilms request failed", { status: res.status, personId });
      return [];
    }

    const data = (await res.json()) as { crew?: TmdbPersonMovieCredit[] };
    const crew = Array.isArray(data.crew) ? data.crew : [];
    const films: DirectedFilm[] = [];

    for (const credit of crew) {
      if (credit.job !== "Director") continue;
      const year = credit.release_date ? parseInt(credit.release_date.slice(0, 4), 10) : NaN;
      if (!Number.isFinite(year)) continue;
      if (credit.title) films.push({ title: credit.title, year });
      if (credit.original_title && credit.original_title !== credit.title) {
        films.push({ title: credit.original_title, year });
      }
    }

    return films;
  } catch (error) {
    console.warn("TMDB getDirectedFilms error", { personId, error });
    return [];
  }
}

export async function searchPerson(
  name: string
): Promise<{ id: number; name: string; profilePath: string | null } | null> {
  if (!TMDB_API_KEY) return null;

  const query = encodeURIComponent(name.trim());
  const url = `${TMDB_API_BASE}/search/person?api_key=${TMDB_API_KEY}&query=${query}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      console.warn("TMDB searchPerson request failed", { status: res.status, name });
      return null;
    }

    const data = (await res.json()) as TmdbPersonSearchResponse;
    if (!Array.isArray(data.results) || data.results.length === 0) {
      return null;
    }

    const first = data.results[0];
    return {
      id: first.id,
      name: first.name,
      profilePath: first.profile_path ?? null,
    };
  } catch (error) {
    console.warn("TMDB searchPerson error", { name, error });
    return null;
  }
}

export interface SuggestedFilm {
  id: number;
  title: string;
  originalTitle: string | null;
  year: number | null;
  posterPath: string | null;
  voteCount: number;
}

interface TmdbFilmCredit {
  id?: number;
  title?: string;
  original_title?: string;
  release_date?: string | null;
  poster_path?: string | null;
  vote_count?: number;
  job?: string;
}

const toSuggestedFilm = (raw: TmdbFilmCredit): SuggestedFilm | null => {
  if (typeof raw.id !== "number" || !raw.title?.trim()) return null;
  const year = raw.release_date ? parseInt(raw.release_date.slice(0, 4), 10) : NaN;
  return {
    id: raw.id,
    title: raw.title.trim(),
    originalTitle: raw.original_title?.trim() || null,
    year: Number.isFinite(year) ? year : null,
    posterPath: raw.poster_path ?? null,
    voteCount: typeof raw.vote_count === "number" ? raw.vote_count : 0,
  };
};

async function fetchSuggestedList(url: string, label: string): Promise<SuggestedFilm[]> {
  if (!TMDB_API_KEY) return [];

  try {
    const res = await fetchTmdb(url);
    if (!res?.ok) {
      console.warn(`TMDB ${label} request failed`, { status: res?.status });
      return [];
    }
    const data = (await res.json()) as { results?: TmdbFilmCredit[]; cast?: TmdbFilmCredit[]; crew?: TmdbFilmCredit[] };
    const rows = data.results ?? data.cast ?? data.crew ?? [];
    const films: SuggestedFilm[] = [];
    const seen = new Set<number>();
    for (const row of rows) {
      const film = toSuggestedFilm(row);
      if (!film || seen.has(film.id)) continue;
      seen.add(film.id);
      films.push(film);
    }
    return films.sort((a, b) => b.voteCount - a.voteCount);
  } catch (error) {
    console.warn(`TMDB ${label} error`, error);
    return [];
  }
}

/** Films this person directed, most-voted first. */
export async function getDirectedSuggestions(personId: number): Promise<SuggestedFilm[]> {
  const url = `${TMDB_API_BASE}/person/${personId}/movie_credits?api_key=${TMDB_API_KEY}`;
  if (!TMDB_API_KEY) return [];

  try {
    const res = await fetchTmdb(url);
    if (!res?.ok) return [];
    const data = (await res.json()) as { crew?: TmdbFilmCredit[] };
    const films: SuggestedFilm[] = [];
    const seen = new Set<number>();
    for (const row of data.crew ?? []) {
      const job = row.job?.trim().toLowerCase() ?? "";
      if (job !== "director" && job !== "co-director") continue;
      const film = toSuggestedFilm(row);
      if (!film || seen.has(film.id)) continue;
      seen.add(film.id);
      films.push(film);
    }
    return films.sort((a, b) => b.voteCount - a.voteCount);
  } catch (error) {
    console.warn("TMDB getDirectedSuggestions error", { personId, error });
    return [];
  }
}

/** Films this person acted in, most-voted first. */
export async function getActingSuggestions(personId: number): Promise<SuggestedFilm[]> {
  const url = `${TMDB_API_BASE}/person/${personId}/movie_credits?api_key=${TMDB_API_KEY}`;
  return fetchSuggestedList(url, "getActingSuggestions");
}

/** Popular films in one genre. */
export async function discoverByGenre(genreId: number): Promise<SuggestedFilm[]> {
  const url = `${TMDB_API_BASE}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&sort_by=popularity.desc&vote_count.gte=400&include_adult=false&language=en-US`;
  return fetchSuggestedList(url, "discoverByGenre");
}

/** Films TMDB places next to one the viewer already liked. */
export async function getSimilarFilms(movieId: number): Promise<SuggestedFilm[]> {
  const url = `${TMDB_API_BASE}/movie/${movieId}/recommendations?api_key=${TMDB_API_KEY}&language=en-US`;
  return fetchSuggestedList(url, "getSimilarFilms");
}

