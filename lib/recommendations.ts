import {
  discoverByGenre,
  getActingSuggestions,
  getDirectedSuggestions,
  getMovieCredits,
  getMovieDossier,
  getSimilarFilms,
  searchMovie,
  searchPerson,
  type SuggestedFilm,
} from "@/lib/tmdb";

export interface FilmRecommendation {
  id: number;
  title: string;
  year: number | null;
  posterUrl: string | null;
  reason: string;
}

const GENRE_IDS: Record<string, number> = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Mystery: 9648,
  Romance: 10749,
  "Science Fiction": 878,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

const compactTitle = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "");

const posterUrl = (path: string | null) => (path ? `https://image.tmdb.org/t/p/w342${path}` : null);

const parseDate = (dateStr: unknown) => {
  if (typeof dateStr !== "string" || !dateStr) return null;
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) return parsed;
  const parts = dateStr.split("/");
  if (parts.length === 3) {
    const [month, day, year] = parts.map(Number);
    return new Date(year, month - 1, day);
  }
  return null;
};

const rowTitle = (entry: Record<string, unknown>) => {
  const raw = entry["Name"] ?? entry["Film"] ?? entry["Title"] ?? entry["Movie"];
  return typeof raw === "string" ? raw.trim() : "";
};

const rowYear = (entry: Record<string, unknown>) => {
  const raw = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];
  const year = typeof raw === "number" ? raw : typeof raw === "string" ? parseInt(raw, 10) : NaN;
  return Number.isFinite(year) ? year : NaN;
};

const rowRating = (entry: Record<string, unknown>) => {
  const raw = entry["Rating"];
  const rating = typeof raw === "number" ? raw : typeof raw === "string" ? parseFloat(raw) : NaN;
  return Number.isFinite(rating) ? rating : 0;
};

const seenTitles = (rows: Record<string, unknown>[]) => {
  const seen = new Set<string>();
  for (const entry of rows) {
    const title = compactTitle(rowTitle(entry));
    if (title) seen.add(title);
  }
  return seen;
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

const topNames = (scores: Map<string, number>, count: number) =>
  [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, count)
    .map(([name]) => name);

const filmsForPerson = async (name: string, role: "director" | "actor") => {
  const person = await searchPerson(name);
  if (!person || compactTitle(person.name) !== compactTitle(name)) return [];
  const films = role === "director" ? await getDirectedSuggestions(person.id) : await getActingSuggestions(person.id);
  return films.filter((film) => film.voteCount >= 80 && (film.year == null || film.year <= 2026));
};

const unseen = (film: SuggestedFilm, seen: Set<string>, used: Set<number>) => {
  if (used.has(film.id) || film.voteCount < 80) return false;
  if (film.year != null && film.year > 2026) return false;
  const titles = [film.title, film.originalTitle].filter((title): title is string => Boolean(title));
  return titles.every((title) => !seen.has(compactTitle(title)));
};

export async function buildRecommendations(
  diary: Record<string, unknown>[],
  watched: Record<string, unknown>[]
): Promise<FilmRecommendation[]> {
  const seen = seenTitles([...diary, ...watched]);
  const thisYear = diary.filter((entry) => {
    const date = parseDate(entry["Date"] ?? entry["Diary Date"] ?? entry["Watched Date"]);
    return date?.getFullYear() === 2026 && rowTitle(entry) && Number.isFinite(rowYear(entry));
  });

  const seeds = [...thisYear].sort((a, b) => rowRating(b) - rowRating(a)).slice(0, 6);
  if (seeds.length === 0) return [];

  const profiles = await mapPool(seeds, 3, async (entry) => {
    const title = rowTitle(entry);
    const year = rowYear(entry);
    const movieId = (await searchMovie(title, year)) ?? (await searchMovie(title, Number.NaN, { requireTitle: true }));
    if (!movieId) return null;
    const dossier = await getMovieDossier(movieId);
    if (!dossier) return null;
    return { movieId, title, rating: Math.max(rowRating(entry), 1), dossier };
  });

  const known = profiles.filter((profile): profile is NonNullable<typeof profile> => profile != null);
  if (known.length === 0) return [];

  const directorScores = new Map<string, number>();
  const genreScores = new Map<string, number>();
  for (const profile of known) {
    for (const name of profile.dossier.directors) {
      const trimmed = name.trim();
      if (!trimmed) continue;
      directorScores.set(trimmed, (directorScores.get(trimmed) ?? 0) + profile.rating);
    }
    for (const genre of profile.dossier.genres) {
      if (!GENRE_IDS[genre]) continue;
      genreScores.set(genre, (genreScores.get(genre) ?? 0) + profile.rating);
    }
  }

  const actorScores = new Map<string, number>();
  const actressScores = new Map<string, number>();
  const creditProfiles = known.slice(0, 4);
  const credits = await mapPool(creditProfiles, 3, async (profile) => {
    const result = await getMovieCredits(profile.movieId);
    return { rating: profile.rating, cast: result?.cast?.slice(0, 5) ?? [] };
  });

  for (const credit of credits) {
    for (const member of credit.cast) {
      const name = member?.name?.trim();
      if (!name) continue;
      const billing = Math.max(1, 6 - (typeof member.order === "number" ? member.order : 5));
      const points = credit.rating * billing;
      if (member.gender === 2) actorScores.set(name, (actorScores.get(name) ?? 0) + points);
      else if (member.gender === 1) actressScores.set(name, (actressScores.get(name) ?? 0) + points);
    }
  }

  const [directors, actors, actresses, genres] = [
    topNames(directorScores, 2),
    topNames(actorScores, 1),
    topNames(actressScores, 1),
    topNames(genreScores, 2),
  ];

  const [directorFilms, secondDirectorFilms, actorFilms, actressFilms, genreFilms, secondGenreFilms, similarFilms] =
    await Promise.all([
      directors[0] ? filmsForPerson(directors[0], "director") : Promise.resolve([]),
      directors[1] ? filmsForPerson(directors[1], "director") : Promise.resolve([]),
      actors[0] ? filmsForPerson(actors[0], "actor") : Promise.resolve([]),
      actresses[0] ? filmsForPerson(actresses[0], "actor") : Promise.resolve([]),
      genres[0] && GENRE_IDS[genres[0]] ? discoverByGenre(GENRE_IDS[genres[0]]) : Promise.resolve([]),
      genres[1] && GENRE_IDS[genres[1]] ? discoverByGenre(GENRE_IDS[genres[1]]) : Promise.resolve([]),
      getSimilarFilms(known[0].movieId),
    ]);

  const buckets: { films: SuggestedFilm[]; reason: string }[] = [
    { films: directorFilms, reason: directors[0] ? `Directed by ${directors[0]}` : "" },
    { films: actorFilms, reason: actors[0] ? `With ${actors[0]}` : "" },
    { films: genreFilms, reason: genres[0] ? `More ${genres[0].toLowerCase()}` : "" },
    { films: actressFilms, reason: actresses[0] ? `With ${actresses[0]}` : "" },
    { films: secondDirectorFilms, reason: directors[1] ? `If you like ${directors[1]}` : "" },
    { films: similarFilms, reason: `Because you liked ${known[0].title}` },
    { films: secondGenreFilms, reason: genres[1] ? `More ${genres[1].toLowerCase()}` : "" },
  ];

  const used = new Set<number>(known.map((profile) => profile.movieId));
  const picks: FilmRecommendation[] = [];
  const cursors = buckets.map(() => 0);

  while (picks.length < 10) {
    let added = false;
    for (let index = 0; index < buckets.length && picks.length < 10; index += 1) {
      const bucket = buckets[index];
      if (!bucket.reason) continue;
      while (cursors[index] < bucket.films.length) {
        const film = bucket.films[cursors[index]];
        cursors[index] += 1;
        if (!unseen(film, seen, used)) continue;
        used.add(film.id);
        picks.push({
          id: film.id,
          title: film.title,
          year: film.year,
          posterUrl: posterUrl(film.posterPath),
          reason: bucket.reason,
        });
        added = true;
        break;
      }
    }
    if (!added) break;
  }

  return picks;
}
