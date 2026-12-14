"use client";

import { useEffect, useState } from "react";

export type RatedFilm = {
  title: string;
  year: number | null;
  rating: number;
};

export type RatedFilmWithPoster = RatedFilm & {
  posterUrl: string | null;
};

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

const parseLetterboxdDate = (dateStr: string) => {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) return date;

  const parts = dateStr.split("/");
  if (parts.length === 3) {
    const [month, day, year] = parts.map(Number); // MM/DD/YYYY
    return new Date(year, month - 1, day);
  }

  return null;
};

const extractRatedFilmsFor2026 = (ratingsData: any[]): RatedFilm[] => {
  const ratedFilms: RatedFilm[] = [];

  for (const entry of ratingsData) {
    const date = parseLetterboxdDate(entry["Date"] ?? entry["Watched Date"]);
    if (!date || date.getFullYear() !== 2026) continue;

    // Prefer 0–5 rating; fall back to 10-based if present
    let ratingNum: number | null = null;
    if (entry["Rating"] != null) {
      const r = typeof entry["Rating"] === "string" ? parseFloat(entry["Rating"]) : Number(entry["Rating"]);
      if (!isNaN(r)) ratingNum = r;
    } else if (entry["Rating (out of 5)"] != null) {
      const r =
        typeof entry["Rating (out of 5)"] === "string"
          ? parseFloat(entry["Rating (out of 5)"])
          : Number(entry["Rating (out of 5)"]);
      if (!isNaN(r)) ratingNum = r;
    } else if (entry["Rating (10-based)"] != null) {
      const r =
        typeof entry["Rating (10-based)"] === "string"
          ? parseFloat(entry["Rating (10-based)"])
          : Number(entry["Rating (10-based)"]);
      if (!isNaN(r)) ratingNum = r / 2;
    }

    if (ratingNum === null || isNaN(ratingNum)) continue;

    const rawYear = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];
    let yearNum = rawYear ? (typeof rawYear === "string" ? parseInt(rawYear, 10) : Number(rawYear)) : null;

    // Fallback: if no explicit year column, derive from the rating/watched date year
    if ((!yearNum || isNaN(yearNum)) && date) {
      yearNum = date.getFullYear();
    }

    const title =
      entry["Name"] ??
      entry["Film"] ??
      entry["Title"] ??
      entry["Movie"] ??
      "Unknown Title";

    ratedFilms.push({
      title: String(title),
      year: !isNaN(yearNum || NaN) && yearNum ? yearNum : null,
      rating: ratingNum,
    });
  }

  return ratedFilms;
};

const dedupeByTitle = (films: RatedFilm[]): RatedFilm[] => {
  const map = new Map<string, RatedFilm>();
  for (const film of films) {
    const key = film.title.toLowerCase().trim();
    const existing = map.get(key);
    if (!existing || film.rating > existing.rating) {
      map.set(key, film);
    }
  }
  return Array.from(map.values());
};

const extractRatedFilmsFor2026Releases = (ratingsData: any[]): RatedFilm[] => {
  // Start from the 2026 diary/ratings entries, then keep only films whose release year is 2026
  const base = extractRatedFilmsFor2026(ratingsData);
  return base.filter((film) => film.year === 2026);
};

export const useTopAndBottomRatedFilms2026 = () => {
  const [topFilms, setTopFilms] = useState<RatedFilmWithPoster[] | null>(null);
  const [bottomFilms, setBottomFilms] = useState<RatedFilmWithPoster[] | null>(null);

  useEffect(() => {
    const load = async () => {
      if (typeof window === "undefined") {
        setTopFilms(null);
        setBottomFilms(null);
        return;
      }

      // Prefer diary data; fall back to ratings export if needed
      const storedDiary = window.localStorage.getItem("diaryData");
      const storedRatings = window.localStorage.getItem("ratingsData");

      const raw = storedDiary ?? storedRatings;
      if (!raw) {
        setTopFilms(null);
        setBottomFilms(null);
        return;
      }

      const parsed = JSON.parse(raw) as any[];
      const ratedFilms = dedupeByTitle(extractRatedFilmsFor2026(parsed));

      if (ratedFilms.length === 0) {
        setTopFilms(null);
        setBottomFilms(null);
        return;
      }

      const descSorted = [...ratedFilms].sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return a.title.localeCompare(b.title);
      });
      const ascSorted = [...ratedFilms].sort((a, b) => {
        if (a.rating !== b.rating) return a.rating - b.rating;
        return a.title.localeCompare(b.title);
      });

      const topFive = descSorted.slice(0, 5);
      const bottomFive = ascSorted.slice(0, 5);

      if (!TMDB_API_KEY) {
        setTopFilms(topFive.map((f) => ({ ...f, posterUrl: null })));
        setBottomFilms(bottomFive.map((f) => ({ ...f, posterUrl: null })));
        return;
      }

      const keyFor = (f: RatedFilm) => `${f.title}__${f.year ?? "unknown"}__${f.rating}`;
      const uniqueMap = new Map<string, RatedFilm>();
      for (const f of [...topFive, ...bottomFive]) {
        const k = keyFor(f);
        if (!uniqueMap.has(k)) uniqueMap.set(k, f);
      }

      const posterMap = new Map<string, string | null>();

      for (const [key, film] of uniqueMap.entries()) {
        try {
          const query = encodeURIComponent(film.title);
          const yearParam = film.year ? `&year=${film.year}` : "";
          const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${query}${yearParam}`;

          const res = await fetch(url);
          if (!res.ok) {
            posterMap.set(key, null);
            continue;
          }

          const data = await res.json();
          const first = Array.isArray(data.results) && data.results.length > 0 ? data.results[0] : null;

          const posterUrl = first?.poster_path
            ? `https://image.tmdb.org/t/p/w500${first.poster_path}`
            : null;

          posterMap.set(key, posterUrl);
        } catch {
          posterMap.set(key, null);
        }
      }

      const withTopPosters: RatedFilmWithPoster[] = topFive.map((f) => ({
        ...f,
        posterUrl: posterMap.get(keyFor(f)) ?? null,
      }));

      const withBottomPosters: RatedFilmWithPoster[] = bottomFive.map((f) => ({
        ...f,
        posterUrl: posterMap.get(keyFor(f)) ?? null,
      }));

      setTopFilms(withTopPosters);
      setBottomFilms(withBottomPosters);
    };

    load();
  }, []);

  return { topFilms, bottomFilms };
};

export const useTopAndBottomRatedFilms2026Releases = () => {
  const [topFilms, setTopFilms] = useState<RatedFilmWithPoster[] | null>(null);
  const [bottomFilms, setBottomFilms] = useState<RatedFilmWithPoster[] | null>(null);

  useEffect(() => {
    const load = async () => {
      if (typeof window === "undefined") {
        setTopFilms(null);
        setBottomFilms(null);
        return;
      }

      const storedDiary = window.localStorage.getItem("diaryData");
      const storedRatings = window.localStorage.getItem("ratingsData");
      const raw = storedDiary ?? storedRatings;

      if (!raw) {
        setTopFilms(null);
        setBottomFilms(null);
        return;
      }

      const parsed = JSON.parse(raw) as any[];
      const ratedFilms = dedupeByTitle(extractRatedFilmsFor2026Releases(parsed));

      if (ratedFilms.length === 0) {
        setTopFilms(null);
        setBottomFilms(null);
        return;
      }

      const descSorted = [...ratedFilms].sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return a.title.localeCompare(b.title);
      });
      const ascSorted = [...ratedFilms].sort((a, b) => {
        if (a.rating !== b.rating) return a.rating - b.rating;
        return a.title.localeCompare(b.title);
      });

      const topFive = descSorted.slice(0, 5);
      const bottomFive = ascSorted.slice(0, 5);

      if (!TMDB_API_KEY) {
        setTopFilms(topFive.map((f) => ({ ...f, posterUrl: null })));
        setBottomFilms(bottomFive.map((f) => ({ ...f, posterUrl: null })));
        return;
      }

      const keyFor = (f: RatedFilm) => `${f.title}__${f.year ?? "unknown"}__${f.rating}`;
      const uniqueMap = new Map<string, RatedFilm>();
      for (const f of [...topFive, ...bottomFive]) {
        const k = keyFor(f);
        if (!uniqueMap.has(k)) uniqueMap.set(k, f);
      }

      const posterMap = new Map<string, string | null>();

      for (const [key, film] of uniqueMap.entries()) {
        try {
          const query = encodeURIComponent(film.title);
          const yearParam = film.year ? `&year=${film.year}` : "";
          const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${query}${yearParam}`;

          const res = await fetch(url);
          if (!res.ok) {
            posterMap.set(key, null);
            continue;
          }

          const data = await res.json();
          const first = Array.isArray(data.results) && data.results.length > 0 ? data.results[0] : null;

          const posterUrl = first?.poster_path
            ? `https://image.tmdb.org/t/p/w500${first.poster_path}`
            : null;

          posterMap.set(key, posterUrl);
        } catch {
          posterMap.set(key, null);
        }
      }

      const withTopPosters: RatedFilmWithPoster[] = topFive.map((f) => ({
        ...f,
        posterUrl: posterMap.get(keyFor(f)) ?? null,
      }));

      const withBottomPosters: RatedFilmWithPoster[] = bottomFive.map((f) => ({
        ...f,
        posterUrl: posterMap.get(keyFor(f)) ?? null,
      }));

      setTopFilms(withTopPosters);
      setBottomFilms(withBottomPosters);
    };

    load();
  }, []);

  return { topFilms, bottomFilms };
};

