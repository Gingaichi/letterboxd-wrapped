import { getMovieCredits, searchMovie, TmdbCreditsResponse } from "@/lib/tmdb";

export interface WatchedMovie {
  title: string;
  year: number;
}

export interface CinemaPersonStat {
  name: string;
  count: number;
}

export interface CinemaStats {
  topActor: CinemaPersonStat | null;
  topActress: CinemaPersonStat | null;
  topDirector: CinemaPersonStat | null;
}

type NormalizedKey = string;

interface UniqueMovieEntry {
  movie: WatchedMovie;
  watchCount: number;
}

const normalizeMovieKey = (movie: WatchedMovie): NormalizedKey => {
  return `${movie.title.trim().toLowerCase()}__${movie.year}`;
};

const buildUniqueMovieList = (watchedMovies: WatchedMovie[]): UniqueMovieEntry[] => {
  const map = new Map<NormalizedKey, UniqueMovieEntry>();

  for (const m of watchedMovies) {
    const key = normalizeMovieKey(m);
    const existing = map.get(key);
    if (existing) {
      existing.watchCount += 1;
    } else {
      map.set(key, { movie: m, watchCount: 1 });
    }
  }

  return Array.from(map.values());
};

const incrementCounts = (map: Map<string, number>, names: Set<string>, amount: number) => {
  for (const name of names) {
    const current = map.get(name) ?? 0;
    map.set(name, current + amount);
  }
};

const getTopPerson = (map: Map<string, number>): CinemaPersonStat | null => {
  let topName: string | null = null;
  let topCount = 0;

  for (const [name, count] of map.entries()) {
    if (count > topCount) {
      topName = name;
      topCount = count;
    }
  }

  if (!topName) return null;
  return { name: topName, count: topCount };
};

const collectPeopleFromCredits = (
  credits: TmdbCreditsResponse,
  watchCount: number,
  actorCountsMale: Map<string, number>,
  actorCountsFemale: Map<string, number>,
  directorCounts: Map<string, number>
) => {
  const maleActorsInMovie = new Set<string>();
  const femaleActorsInMovie = new Set<string>();
  const directorsInMovie = new Set<string>();

  // Top 5 billed cast members only
  const topCast = Array.isArray(credits.cast) ? credits.cast.slice(0, 5) : [];

  for (const member of topCast) {
    const name = member?.name?.trim();
    if (!name) continue;

    // TMDb gender: 1 = Female, 2 = Male
    if (member.gender === 2) {
      maleActorsInMovie.add(name);
    } else if (member.gender === 1) {
      femaleActorsInMovie.add(name);
    }
  }

  // Directors from crew
  if (Array.isArray(credits.crew)) {
    for (const crewMember of credits.crew) {
      if (!crewMember || crewMember.job !== "Director") continue;
      const name = crewMember.name?.trim();
      if (!name) continue;
      directorsInMovie.add(name);
    }
  }

  // Avoid double counting within the same movie by using sets,
  // but weight by how many times the movie was watched.
  incrementCounts(actorCountsMale, maleActorsInMovie, watchCount);
  incrementCounts(actorCountsFemale, femaleActorsInMovie, watchCount);
  incrementCounts(directorCounts, directorsInMovie, watchCount);
};

export async function calculateMostWatchedPeople(
  watchedMovies: WatchedMovie[]
): Promise<CinemaStats> {
  if (!watchedMovies || watchedMovies.length === 0) {
    return {
      topActor: null,
      topActress: null,
      topDirector: null,
    };
  }

  const uniqueMovies = buildUniqueMovieList(watchedMovies);

  // Fetch TMDb data in parallel, avoiding duplicate calls per (title, year)
  const creditsResults = await Promise.all(
    uniqueMovies.map(async ({ movie, watchCount }) => {
      try {
        const movieId = await searchMovie(movie.title, movie.year);
        if (!movieId) return null;

        const credits = await getMovieCredits(movieId);
        if (!credits) return null;

        return { movie, watchCount, credits };
      } catch {
        // Skip movies that fail to fetch
        return null;
      }
    })
  );

  const actorCountsMale = new Map<string, number>();
  const actorCountsFemale = new Map<string, number>();
  const directorCounts = new Map<string, number>();

  for (const item of creditsResults) {
    if (!item) continue;
    collectPeopleFromCredits(
      item.credits,
      item.watchCount,
      actorCountsMale,
      actorCountsFemale,
      directorCounts
    );
  }

  return {
    topActor: getTopPerson(actorCountsMale),
    topActress: getTopPerson(actorCountsFemale),
    topDirector: getTopPerson(directorCounts),
  };
}

