"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { useChapterReady } from "@/lib/chapterReady";
import type { WatchedMovie } from "@/lib/cinemaStats";
import { calculateMostRewatchedMovies, type MostRewatchedMovie } from "@/lib/rewatches";
import { searchMovieWithPoster } from "@/lib/tmdb";

const parseLetterboxdDate = (dateStr: string) => {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) return parsed;

  const parts = dateStr.split("/");
  if (parts.length === 3) {
    const [month, day, year] = parts.map(Number);
    return new Date(year, month - 1, day);
  }
  return null;
};

const getRewatchComment = (count: number): string => {
  if (count < 2) {
    return "You didn't rewatch any movies this year. Why?";
  }

  const map: Record<number, string> = {
    2: "Okay, once was not enough. Reasonable… we guess.",
    3: "Three rewatches? That’s officially a comfort movie.",
    4: "Four times. At this point you’re quoting full scenes.",
    5: "Five rewatches. Do you even watch other movies anymore?",
    6: "Six rewatches. Friends and family are getting concerned.",
    7: "Seven rewatches. This is no longer a phase.",
    8: "Eight rewatches. You’ve basically moved in with this film.",
    9: "Nine rewatches. This is a committed long‑term relationship.",
    10: "Ten rewatches. This is beyond obsession. Seek professional help (or don’t).",
  };

  return map[count] ?? map[10];
};

interface MostRewatchedMovieWithPoster extends MostRewatchedMovie {
  posterUrl: string | null;
}

export default function RewatchesPage() {
  const [topRewatches, setTopRewatches] = useState<MostRewatchedMovieWithPoster[] | null>(null);
  const [maxCount, setMaxCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  useChapterReady("rewatches", !loading);

  useEffect(() => {
    const load = async () => {
      try {
        if (typeof window === "undefined") return;

        const stored = window.localStorage.getItem("diaryData");
        if (!stored) {
          setTopRewatches(null);
          setMaxCount(0);
          return;
        }

        const raw = JSON.parse(stored) as any[];
        const movies2026: WatchedMovie[] = [];

        for (const entry of raw) {
          const date = parseLetterboxdDate(entry["Date"] ?? entry["Watched Date"]);
          if (!date || date.getFullYear() !== 2026) continue;

          const titleRaw =
            entry["Name"] ??
            entry["Film"] ??
            entry["Title"] ??
            entry["Movie"];
          const yearRaw = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];

          const title = typeof titleRaw === "string" ? titleRaw.trim() : String(titleRaw ?? "");
          const year =
            typeof yearRaw === "number"
              ? yearRaw
              : typeof yearRaw === "string"
              ? parseInt(yearRaw, 10)
              : NaN;

          if (!title || !Number.isFinite(year)) continue;

          movies2026.push({ title, year });
        }

        if (movies2026.length === 0) {
          setTopRewatches(null);
          setMaxCount(0);
          return;
        }

        const mostRewatched = calculateMostRewatchedMovies(movies2026);
        if (mostRewatched.length === 0) {
          setTopRewatches(null);
          setMaxCount(1);
          return;
        }

        const withPosters: MostRewatchedMovieWithPoster[] = await Promise.all(
          mostRewatched.map(async (movie) => {
            const result = await searchMovieWithPoster(movie.title, movie.year);
            return {
              ...movie,
              posterUrl: result.posterUrl,
            };
          })
        );

        setTopRewatches(withPosters);
        setMaxCount(withPosters[0]?.count ?? 0);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const hasRewatches = topRewatches && topRewatches.length > 0 && maxCount >= 2;
  const comment = getRewatchComment(maxCount);

  return (
    <main className="relative min-h-screen bg-[#111827] text-white flex items-center justify-center overflow-hidden px-4 sm:px-6 py-8 sm:py-0">
      {/* Navigation arrows (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/cinema"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#111827] transition">
            <span className="translate-x-0 group-hover:-translate-x-1 transition-transform text-lg">
              &larr;
            </span>
          </span>
        </Link>
      </div>

      <div className="hidden sm:flex absolute inset-y-0 right-0 items-center pr-4 sm:pr-6">
        <Link
          href="/summary"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#111827] transition">
            <span className="translate-x-0 group-hover:translate-x-1 transition-transform text-lg">
              &rarr;
            </span>
          </span>
        </Link>
      </div>

      <div className="max-w-3xl w-full text-center space-y-6 sm:space-y-8 mx-auto sm:translate-x-2 md:translate-x-4 pb-24 sm:pb-0">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.18em] uppercase">
          Your Unhealthy Obsession
        </h1>

        {loading && <LetterboxLoader label="Investigating your most rewatched chaos..." />}

        {!loading && !hasRewatches && (
          <div className="space-y-4">
            <p className="text-sm sm:text-base text-gray-200">
              This year you had <span className="font-semibold">no rewatches</span>.
            </p>
            <p className="text-sm sm:text-base text-gray-400">
              You didn&apos;t rewatch any movies, why?
            </p>
          </div>
        )}

        {hasRewatches && topRewatches && (
          <div className="space-y-5 sm:space-y-6">
            <p className="text-sm sm:text-base text-gray-200">
              This year you had an <span className="font-semibold">unhealthy obsession</span> with
              the following {topRewatches.length > 1 ? "movies" : "movie"}...
            </p>
            <p className="text-xs sm:text-sm text-gray-400">{comment}</p>

            <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
              {topRewatches.map((movie) => (
                <div
                  key={`${movie.title}-${movie.year}`}
                  className="flex w-[76%] max-w-[15.5rem] flex-col items-center rounded-2xl border border-white/10 bg-neutral-900 px-3 py-4 text-center shadow-[0_8px_18px_rgba(0,0,0,0.45)] sm:w-full sm:max-w-sm sm:rounded-3xl sm:px-7 sm:py-8 sm:shadow-[0_18px_50px_rgba(0,0,0,0.7)]"
                >
                  <div>
                    <div className="mb-2 flex w-full items-center justify-center overflow-hidden rounded-xl sm:mb-4 sm:rounded-2xl">
                      {movie.posterUrl ? (
                        <img
                          src={movie.posterUrl}
                          alt={movie.title}
                          className="h-48 w-full object-contain sm:h-96"
                        />
                      ) : (
                        <div className="flex h-36 items-center justify-center text-[0.65rem] text-gray-500 sm:h-56 sm:text-sm">
                          Poster not available
                        </div>
                      )}
                    </div>
                    <p className="mb-2 text-[0.6rem] uppercase tracking-[0.18em] text-gray-400 sm:mb-3 sm:text-xs sm:tracking-[0.22em]">
                      Most Rewatched
                    </p>
                    <h2 className="mb-1 text-base font-semibold sm:text-2xl">{movie.title}</h2>
                    <p className="mb-2 text-[0.65rem] text-gray-400 sm:mb-3 sm:text-sm">
                      {movie.year || "Year unknown"}
                    </p>
                  </div>
                  <p className="text-xs text-gray-200 sm:text-base">
                    You rewatched it{" "}
                    <span className="font-semibold">
                      {movie.count} {movie.count === 1 ? "time" : "times"}
                    </span>
                    .
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile prev/next buttons at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/cinema"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 text-white px-4 py-3 text-xs font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.5)] active:translate-y-px transition-transform"
        >
          <span className="text-base">&larr;</span>
          <span>Previous</span>
        </Link>
        <Link
          href="/summary"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white text-[#111827] px-4 py-3 text-xs font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.7)] active:translate-y-px transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}

