"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { findRatingChanges, formatRating, type RatingChange } from "@/lib/ratingChanges";
import { useChapterReady } from "@/lib/chapterReady";
import { searchMovieWithPoster } from "@/lib/tmdb";

type ChangeWithPoster = RatingChange & { posterUrl: string | null };

const yearLabel = (date: Date | null) => (date ? String(date.getFullYear()) : "earlier");

export default function ChangedPage() {
  const router = useRouter();
  const [changes, setChanges] = useState<ChangeWithPoster[] | null>(null);
  const [loading, setLoading] = useState(true);
  useChapterReady("changed", !loading);

  useEffect(() => {
    const load = async () => {
      try {
        if (typeof window === "undefined") return;

        const stored = window.localStorage.getItem("diaryData");
        if (!stored) {
          setChanges([]);
          return;
        }

        const rows = JSON.parse(stored) as Record<string, unknown>[];
        const found = findRatingChanges(rows);
        setChanges(found.map((change) => ({ ...change, posterUrl: null })));

        const withPosters = await Promise.all(
          found.map(async (change) => {
            const result = await searchMovieWithPoster(change.title, change.year ?? Number.NaN);
            return { ...change, posterUrl: result.posterUrl };
          })
        );
        setChanges(withPosters);
      } catch {
        setChanges([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const count = changes?.length ?? 0;

  useEffect(() => {
    if (loading || count > 0) return;
    if (document.querySelector(".story-scroll")) return;
    router.replace("/summary");
  }, [loading, count, router]);

  if (!loading && count === 0) return null;

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center px-4 py-12 sm:px-8">
      <div className="w-full max-w-3xl">
        <p className="text-center text-xs uppercase tracking-[0.28em]">Rewatches, all years</p>
        <h1 className="mt-3 text-center text-4xl leading-[0.95] sm:text-6xl">How much you&apos;ve changed</h1>
        {loading ? (
          <LetterboxLoader label="Looking through every watch, not just this year." />
        ) : (
          <p className="mx-auto mt-4 max-w-xl text-center text-sm sm:text-base">
            {`${count} ${count === 1 ? "film landed" : "films landed"} somewhere else the next time you watched.`}
          </p>
        )}

        {count > 0 && changes && (
          <ul className="mt-8">
            {changes.map((change) => {
              const delta = change.toRating - change.fromRating;
              const moved = formatRating(Math.abs(delta));
              return (
                <li
                  key={`${change.title}-${change.year}-${change.toDate?.toISOString() ?? ""}`}
                  className="flex items-center gap-3 border-t py-4 sm:gap-5"
                >
                  <div className="h-20 w-14 shrink-0 overflow-hidden sm:h-24 sm:w-16">
                    {change.posterUrl ? (
                      <img src={change.posterUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full border" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <h2 className="text-lg leading-tight sm:text-2xl">{change.title}</h2>
                    <p className="mt-1 text-xs sm:text-sm">
                      {change.year ? `${change.year} · ` : ""}
                      {yearLabel(change.fromDate)} to {yearLabel(change.toDate)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-lg leading-none sm:text-2xl">
                      {formatRating(change.fromRating)} → {formatRating(change.toRating)}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em]">
                      {delta > 0 ? "Up" : "Down"} {moved}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
