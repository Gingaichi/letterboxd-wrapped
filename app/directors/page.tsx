"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { filmsWatchedInYear } from "@/lib/directorLooks";
import { bucketFromGenders, summarizeDirectorSplit, type DirectorSplit } from "@/lib/directorSplit";
import { useChapterReady } from "@/lib/chapterReady";
import { getMovieCredits, searchMovie } from "@/lib/tmdb";

async function classifyFilms(
  films: { title: string; year: number }[]
): Promise<DirectorSplit> {
  const buckets = await mapPool(films, 4, async (film) => {
    const movieId = await searchMovie(film.title, film.year);
    if (!movieId) return bucketFromGenders([]);
    const credits = await getMovieCredits(movieId);
    const genders = (credits?.crew ?? [])
      .filter((member) => member.job === "Director")
      .map((member) => member.gender);
    return bucketFromGenders(genders);
  });
  return summarizeDirectorSplit(buckets);
}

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

export default function DirectorsPage() {
  const [split, setSplit] = useState<DirectorSplit | null>(null);
  const [loading, setLoading] = useState(true);
  useChapterReady("directors", !loading);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const storedDiary = window.localStorage.getItem("diaryData");
        const storedWatched = !storedDiary ? window.localStorage.getItem("watchedData") : null;
        const raw = storedDiary ?? storedWatched;
        if (!raw) {
          if (!cancelled) setSplit(summarizeDirectorSplit([]));
          return;
        }
        const films = filmsWatchedInYear(JSON.parse(raw) as Record<string, string>[], 2026);
        const next = await classifyFilms(films);
        if (!cancelled) setSplit(next);
      } catch {
        if (!cancelled) setSplit(summarizeDirectorSplit([]));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const known = split ? split.male + split.female + split.split : 0;
  const splitPct = known === 0 || !split ? 0 : Math.round((split.split / known) * 100);

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center px-6 py-16">
      <style>{`.story-scroll .director-mark { border-color: #000000 !important; }`}</style>
      <div className="absolute inset-y-0 left-0 hidden items-center pl-4 sm:flex sm:pl-6">
        <Link href="/results" className="inline-flex h-11 w-11 items-center justify-center rounded-full border">
          <span>&larr;</span>
        </Link>
      </div>
      <div className="absolute inset-y-0 right-0 hidden items-center pr-4 sm:flex sm:pr-6">
        <Link href="/continents" className="inline-flex h-11 w-11 items-center justify-center rounded-full border">
          <span>&rarr;</span>
        </Link>
      </div>

      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <p className="text-xs uppercase tracking-[0.35em]">2026</p>
        <h1 className="mt-3 text-3xl leading-tight sm:text-5xl">Who directed your year</h1>
        <p className="mt-3 max-w-md text-sm">The directors behind the films you watched.</p>

        {loading && <LetterboxLoader label="Checking the credits" />}

        {!loading && split && known === 0 && (
          <p className="mt-10 max-w-md text-lg">{split.caption}</p>
        )}

        {!loading && split && known > 0 && (
          <>
            <div className="mt-8 flex w-full max-w-md justify-center gap-8 sm:gap-14">
              <div>
                <p className="text-5xl leading-none sm:text-7xl">{split.menPct}%</p>
                <p className="mt-2 text-xs uppercase tracking-[0.28em]">Male</p>
              </div>
              <div>
                <p className="text-5xl leading-none sm:text-7xl">{split.womenPct}%</p>
                <p className="mt-2 text-xs uppercase tracking-[0.28em]">Female</p>
              </div>
            </div>

            <div
              className="mt-6 flex h-2.5 w-full max-w-md"
              style={{ border: "1px solid rgba(233,247,255,0.4)" }}
            >
              {[
                { pct: split.menPct, color: "#8ebfff" },
                { pct: split.womenPct, color: "#3dce6e" },
                { pct: splitPct, color: "#f0c14a" },
              ]
                .filter((segment) => segment.pct > 0)
                .map((segment, index, segments) => (
                  <div
                    key={segment.color}
                    className="director-mark"
                    style={{
                      width: `${segment.pct}%`,
                      background: segment.color,
                      borderRight: index < segments.length - 1 ? "3px solid #000000" : undefined,
                    }}
                  />
                ))}
            </div>

            <p className="mt-8 max-w-md text-xl leading-snug sm:text-2xl">{split.caption}</p>

            {split.split > 0 && (
              <p className="mt-4 text-xs uppercase tracking-[0.18em]">
                {split.split} {split.split === 1 ? "film was" : "films were"} directed by both
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
