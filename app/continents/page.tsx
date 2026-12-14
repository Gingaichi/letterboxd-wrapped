"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { summarizeContinents, type ContinentSummary } from "@/lib/continents";
import { filmsWatchedInYear } from "@/lib/directorLooks";
import { useChapterReady } from "@/lib/chapterReady";
import { getMovieOriginCode, searchMovie } from "@/lib/tmdb";

const BAR_COLORS = ["#8ebfff", "#ff9ec4", "#f0c14a", "#7ddea8", "#ffb07a", "#c9b6ff"];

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

export default function ContinentsPage() {
  const [summary, setSummary] = useState<ContinentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  useChapterReady("continents", !loading);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const storedDiary = window.localStorage.getItem("diaryData");
        const storedWatched = !storedDiary ? window.localStorage.getItem("watchedData") : null;
        const raw = storedDiary ?? storedWatched;
        if (!raw) {
          if (!cancelled) setSummary(summarizeContinents([]));
          return;
        }
        const films = filmsWatchedInYear(JSON.parse(raw) as Record<string, string>[], 2026);
        const codes = await mapPool(films, 4, async (film) => {
          const movieId = await searchMovie(film.title, film.year);
          if (!movieId) return null;
          return getMovieOriginCode(movieId);
        });
        if (!cancelled) setSummary(summarizeContinents(codes));
      } catch {
        if (!cancelled) setSummary(summarizeContinents([]));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const leaders = summary?.leaders ?? [];
  const leaderLabel =
    leaders.length === 0 ? "" : leaders.length === 1 ? leaders[0] : leaders.slice(0, -1).join(", ") + " and " + leaders[leaders.length - 1];

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center px-6 py-16">
      <div className="absolute inset-y-0 left-0 hidden items-center pl-4 sm:flex sm:pl-6">
        <Link href="/directors" className="inline-flex h-11 w-11 items-center justify-center rounded-full border">
          <span>&larr;</span>
        </Link>
      </div>
      <div className="absolute inset-y-0 right-0 hidden items-center pr-4 sm:flex sm:pr-6">
        <Link href="/badges" className="inline-flex h-11 w-11 items-center justify-center rounded-full border">
          <span>&rarr;</span>
        </Link>
      </div>

      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <p className="text-xs uppercase tracking-[0.35em]">2026</p>
        <h1 className="mt-3 text-3xl leading-tight sm:text-5xl">Where your year came from</h1>
        <p className="mt-3 max-w-md text-sm">Each continent as a share of every film you watched.</p>

        {loading && <LetterboxLoader label="Tracing the map" />}

        {!loading && summary && summary.total === 0 && (
          <p className="mt-10 max-w-md text-lg">No films from 2026 to place on the map.</p>
        )}

        {!loading && summary && summary.total > 0 && (
          <>
            <p className="mt-8 text-xs uppercase tracking-[0.28em]">Watched the most from</p>
            <p className="mt-2 text-4xl leading-none sm:text-6xl">{leaderLabel || "Nowhere we could place"}</p>

            <ul className="mt-8 flex w-full max-w-md flex-col gap-3 text-left">
              {summary.shares.map((share, index) => (
                <li key={share.continent} style={{ opacity: share.count === 0 ? 0.45 : 1 }}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span>{share.continent}</span>
                    <span>{share.pct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full" style={{ background: "rgba(233,247,255,0.16)" }}>
                    <div
                      className="h-full"
                      style={{
                        width: `${share.pct}%`,
                        background: BAR_COLORS[index % BAR_COLORS.length],
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            {summary.unplaced > 0 && (
              <p className="mt-4 text-xs uppercase tracking-[0.18em]">
                {summary.unplaced} {summary.unplaced === 1 ? "film" : "films"} we couldn&apos;t place
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
