const TMDB_API_BASE = "https://api.themoviedb.org/3";

const TMDB_API_KEY = process.env.TMDB_API_KEY ?? process.env.NEXT_PUBLIC_TMDB_API_KEY;

if (!TMDB_API_KEY) {
  // In production you might want to throw; here we fail gracefully and log once.
  console.warn("TMDB API key is not configured. TMDB helpers will return null.");
}

export interface TmdbMovieSearchResult {
  id: number;
  title: string;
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

/**
 * Search TMDb for a movie by title and year.
 * Returns the best-matching movie's ID, or null if none found / on error.
 */
export async function searchMovie(title: string, year: number): Promise<number | null> {
  if (!TMDB_API_KEY) return null;

  const query = encodeURIComponent(title.trim());
  const yearParam = Number.isFinite(year) ? `&year=${year}` : "";
  const url = `${TMDB_API_BASE}/search/movie?api_key=${TMDB_API_KEY}&query=${query}${yearParam}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 }, // cache for 1 day
    });

    if (!res.ok) {
      console.warn("TMDB searchMovie request failed", { status: res.status, title, year });
      return null;
    }

    const data = (await res.json()) as TmdbSearchResponse;
    if (!Array.isArray(data.results) || data.results.length === 0) {
      return null;
    }

    // Results are already ordered by relevance; take the first.
    const first = data.results[0];
    return typeof first.id === "number" ? first.id : null;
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
    const res = await fetch(url, {
      next: { revalidate: 86400 }, // cache for 1 day
    });

    if (!res.ok) {
      console.warn("TMDB getMovieCredits request failed", { status: res.status, movieId });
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
 * Search TMDb for a person by name.
 * Returns basic info including profile path, or null if not found / on error.
 */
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

