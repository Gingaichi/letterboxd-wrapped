import { isArthouseDirector, isFestivalFilm, isOscarFilm, normTitle } from "./badgeCatalog";
import { emptyCinephileStats, type CinephileStats } from "./badges";
import { filmKey as titleYearKey } from "./directorLooks";

export interface FilmProfile {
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

type Row = Record<string, string>;

const parseDate = (value: string | undefined): Date | null => {
  if (!value?.trim()) return null;
  const parsed = new Date(value);
  if (!isNaN(parsed.getTime())) return parsed;
  const parts = value.split("/");
  if (parts.length === 3) {
    const [month, day, year] = parts.map(Number);
    const date = new Date(year, month - 1, day);
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
};

const hasClockTime = (value: string | undefined) => Boolean(value && /\d{1,2}:\d{2}/.test(value));

const rowYear = (row: Row) => {
  const raw = row["Year"] ?? row["Film Year"] ?? row["Release Year"];
  const year = parseInt(raw ?? "", 10);
  return Number.isFinite(year) ? year : null;
};

const rowTitle = (row: Row) => (row["Name"] ?? row["Film"] ?? row["Title"] ?? row["Movie"] ?? "").trim();

const rowRating = (row: Row): number | null => {
  const raw = row["Rating"] ?? row["Rating (out of 5)"];
  if (raw == null || raw === "") {
    const ten = row["Rating (10-based)"];
    if (!ten) return null;
    const tenNum = parseFloat(ten);
    return Number.isFinite(tenNum) ? tenNum / 2 : null;
  }
  const rating = parseFloat(raw);
  return Number.isFinite(rating) ? rating : null;
};

const inYear = (row: Row, year: number) => {
  const date = parseDate(row["Watched Date"] ?? row["Date"] ?? row["Diary Date"]);
  return date?.getFullYear() === year;
};

const looksLikeSequel = (title: string) =>
  /\b(?:part|chapter|volume|vol)\b|\b(?:ii|iii|iv|v|vi)\b|\b[2-9]\b/i.test(title);

export function buildCinephileStats(
  rows: Row[],
  profiles: Map<string, FilmProfile | null>,
  completionist: boolean,
  year = 2026
): CinephileStats {
  const stats = emptyCinephileStats();
  const yearRows = rows.filter((row) => inYear(row, year));
  if (yearRows.length === 0) return stats;

  const rewatches = yearRows.filter((row) => /^yes$/i.test(row["Rewatch"] ?? "")).length;
  stats.rewatchShare = rewatches / yearRows.length;

  const timed = yearRows.filter((row) => hasClockTime(row["Watched Date"] ?? row["Date"] ?? row["Diary Date"]));
  if (timed.length >= 8) {
    const late = timed.filter((row) => {
      const date = parseDate(row["Watched Date"] ?? row["Date"] ?? row["Diary Date"]);
      const hour = date?.getHours() ?? 12;
      return hour >= 22 || hour < 5;
    }).length;
    stats.nightOwlShare = late / timed.length;
  }

  const ratings = new Map<string, number>();
  const films = new Map<string, { title: string; year: number | null }>();
  for (const row of yearRows) {
    const title = rowTitle(row);
    const releaseYear = rowYear(row);
    if (!title || releaseYear == null) continue;
    const key = titleYearKey(title, releaseYear);
    films.set(key, { title, year: releaseYear });
    const rating = rowRating(row);
    if (rating != null) ratings.set(key, rating);
  }

  stats.uniqueFilms = films.size;
  stats.ratedCount = ratings.size;
  if (ratings.size > 0) {
    let sum = 0;
    let fives = 0;
    let harsh = 0;
    for (const rating of ratings.values()) {
      sum += rating;
      if (rating >= 5) fives += 1;
      if (rating <= 1.5) harsh += 1;
    }
    stats.averageRating = sum / ratings.size;
    stats.fiveStarShare = fives / ratings.size;
    stats.harshShare = harsh / ratings.size;
  }

  const directorCounts = new Map<string, number>();
  const countries = new Set<string>();
  const collectionGroups = new Map<number, { key: string; year: number; title: string }[]>();
  let contrarianSum = 0;
  let horror = 0;
  let romance = 0;
  let classic = 0;
  let arthouse = 0;
  let festival = 0;
  let franchise = 0;
  let animation = 0;
  let documentary = 0;
  let oscar = 0;
  let obscure = 0;
  let mainstream = 0;
  let shorts = 0;
  let foreign = 0;
  let auteurFilms = 0;

  for (const [key, film] of films) {
    const profile = profiles.get(key);
    const releaseYear = film.year ?? profile?.releaseYear ?? null;
    if (releaseYear != null && releaseYear < 1980) classic += 1;
    if (isOscarFilm(film.title, releaseYear)) oscar += 1;
    if (isFestivalFilm(film.title, releaseYear)) festival += 1;

    if (!profile) continue;
    const genres = new Set(profile.genres.map((genre) => genre.toLowerCase()));
    if (genres.has("horror")) horror += 1;
    if (genres.has("romance")) romance += 1;
    if (genres.has("animation")) animation += 1;
    if (genres.has("documentary")) documentary += 1;
    if (profile.collectionId != null) {
      franchise += 1;
      const group = collectionGroups.get(profile.collectionId) ?? [];
      group.push({ key, year: profile.releaseYear ?? releaseYear ?? 9999, title: film.title });
      collectionGroups.set(profile.collectionId, group);
    }
    if (profile.runtime != null && profile.runtime > 0 && profile.runtime <= 40) shorts += 1;
    if (profile.originalLanguage && profile.originalLanguage !== "en") foreign += 1;
    if (profile.country) countries.add(profile.country);
    if (profile.voteCount > 0 && profile.voteCount < 500) obscure += 1;
    if (profile.voteCount >= 5000) mainstream += 1;
    if (profile.directors.some((name) => isArthouseDirector(name))) arthouse += 1;

    const rating = ratings.get(key);
    if (
      rating != null &&
      profile.voteAverage != null &&
      profile.voteCount >= 50
    ) {
      contrarianSum += Math.abs(rating - profile.voteAverage / 2);
      stats.contrarianCount += 1;
    }

    for (const name of new Set(profile.directors.map((director) => normTitle(director)))) {
      directorCounts.set(name, (directorCounts.get(name) ?? 0) + 1);
    }
  }

  if (stats.contrarianCount > 0) stats.contrarianDiff = contrarianSum / stats.contrarianCount;

  const total = films.size || 1;
  stats.horrorCount = horror;
  stats.horrorShare = horror / total;
  stats.romanceCount = romance;
  stats.romanceShare = romance / total;
  stats.classicCount = classic;
  stats.classicShare = classic / total;
  stats.arthouseShare = arthouse / total;
  stats.festivalCount = festival;
  stats.franchiseShare = franchise / total;
  stats.animationShare = animation / total;
  stats.documentaryShare = documentary / total;
  stats.oscarShare = oscar / total;
  stats.obscureShare = obscure / total;
  stats.mainstreamShare = mainstream / total;
  stats.shortCount = shorts;
  stats.foreignShare = foreign / total;
  stats.countries = countries.size;
  stats.completionist = completionist;

  for (const [key, film] of films) {
    const profile = profiles.get(key);
    if (!profile) continue;
    if (profile.directors.some((name) => (directorCounts.get(normTitle(name)) ?? 0) >= 3)) auteurFilms += 1;
  }
  stats.auteurShare = auteurFilms / total;

  const directorTotal = directorCounts.size;
  if (directorTotal > 0) {
    let once = 0;
    for (const count of directorCounts.values()) if (count === 1) once += 1;
    stats.oneHitShare = once / directorTotal;
  }

  let sequels = 0;
  const sequelKeys = new Set<string>();
  for (const group of collectionGroups.values()) {
    const earliest = Math.min(...group.map((film) => film.year));
    for (const film of group) {
      if (film.year > earliest || looksLikeSequel(film.title)) sequelKeys.add(film.key);
    }
  }
  for (const [key, film] of films) {
    if (sequelKeys.has(key) || looksLikeSequel(film.title)) sequels += 1;
  }
  stats.sequelCount = sequels;

  return stats;
}
