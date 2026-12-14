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
  actors: CinemaPersonStat[];
  actresses: CinemaPersonStat[];
  directors: CinemaPersonStat[];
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

interface CountedPerson {
  name: string;
  count: number;
}

interface CastTally {
  name: string;
  count: number;
  male: number;
  female: number;
  lean: 1 | 2 | null;
}

const personKey = (id: number | null | undefined, name: string) =>
  typeof id === "number" ? `id:${id}` : `name:${name.toLowerCase()}`;

const bumpPerson = (
  map: Map<string, CountedPerson>,
  id: number | null | undefined,
  name: string
) => {
  const key = personKey(id, name);
  const current = map.get(key);
  if (current) current.count += 1;
  else map.set(key, { name, count: 1 });
};

const isDirectorJob = (job: string | undefined) => {
  const value = job?.trim().toLowerCase() ?? "";
  return value === "director" || value === "co-director";
};

const getTopPeople = (map: Map<string, CountedPerson>, limit = 4): CinemaPersonStat[] => {
  const ranked = [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const selected: CinemaPersonStat[] = [];

  for (const person of ranked) {
    if (selected.length >= limit) {
      const lastCount = selected[selected.length - 1].count;
      if (person.count !== lastCount || person.count <= 1) break;
    }
    selected.push(person);
  }

  return selected;
};

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

const noteCast = (map: Map<string, CastTally>, id: number | null | undefined, name: string, gender: number | null) => {
  const key = personKey(id, name);
  const row = map.get(key) ?? { name, count: 0, male: 0, female: 0, lean: null };
  row.count += 1;
  if (gender === 2) {
    row.male += 1;
    if (row.lean == null) row.lean = 2;
  } else if (gender === 1) {
    row.female += 1;
    if (row.lean == null) row.lean = 1;
  }
  map.set(key, row);
};

const fileCastTallies = (
  tallies: Map<string, CastTally>,
  actorCountsMale: Map<string, CountedPerson>,
  actorCountsFemale: Map<string, CountedPerson>
) => {
  for (const [key, row] of tallies) {
    const side = row.male > row.female ? 2 : row.female > row.male ? 1 : row.lean;
    if (side !== 1 && side !== 2) continue;
    const target = side === 2 ? actorCountsMale : actorCountsFemale;
    target.set(key, { name: row.name, count: row.count });
  }
};

const collectPeopleFromCredits = (
  credits: TmdbCreditsResponse,
  castTallies: Map<string, CastTally>,
  directorCounts: Map<string, CountedPerson>
) => {
  const seenCast = new Set<string>();
  const seenDirectors = new Set<string>();
  const topCast = Array.isArray(credits.cast) ? credits.cast.slice(0, 5) : [];

  for (const member of topCast) {
    const name = member?.name?.trim();
    if (!name) continue;
    const key = personKey(member.id, name);
    if (seenCast.has(key)) continue;
    seenCast.add(key);
    noteCast(castTallies, member.id, name, member.gender ?? null);
  }

  if (Array.isArray(credits.crew)) {
    for (const crewMember of credits.crew) {
      if (!isDirectorJob(crewMember?.job)) continue;
      const name = crewMember.name?.trim();
      if (!name) continue;
      const key = personKey(crewMember.id, name);
      if (seenDirectors.has(key)) continue;
      seenDirectors.add(key);
      bumpPerson(directorCounts, crewMember.id, name);
    }
  }
};

export async function calculateMostWatchedPeople(
  watchedMovies: WatchedMovie[]
): Promise<CinemaStats> {
  if (!watchedMovies || watchedMovies.length === 0) {
    return {
      topActor: null,
      topActress: null,
      topDirector: null,
      actors: [],
      actresses: [],
      directors: [],
    };
  }

  const uniqueMovies = buildUniqueMovieList(watchedMovies);

  const creditsResults = await mapPool(uniqueMovies, 4, async ({ movie }) => {
    try {
      const movieId =
        (await searchMovie(movie.title, movie.year)) ??
        (await searchMovie(movie.title, Number.NaN, { requireTitle: true }));
      if (!movieId) return null;

      const credits = await getMovieCredits(movieId);
      if (!credits) return null;

      return { credits };
    } catch {
      return null;
    }
  });

  const castTallies = new Map<string, CastTally>();
  const actorCountsMale = new Map<string, CountedPerson>();
  const actorCountsFemale = new Map<string, CountedPerson>();
  const directorCounts = new Map<string, CountedPerson>();

  for (const item of creditsResults) {
    if (!item) continue;
    collectPeopleFromCredits(item.credits, castTallies, directorCounts);
  }

  fileCastTallies(castTallies, actorCountsMale, actorCountsFemale);

  const actors = getTopPeople(actorCountsMale);
  const actresses = getTopPeople(actorCountsFemale);
  const directors = getTopPeople(directorCounts);

  return {
    topActor: actors[0] ?? null,
    topActress: actresses[0] ?? null,
    topDirector: directors[0] ?? null,
    actors,
    actresses,
    directors,
  };
}

