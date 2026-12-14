"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useChapterReady } from "@/lib/chapterReady";

export default function ComfortZonePage() {
  const [comfortDecade, setComfortDecade] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [settled, setSettled] = useState(false);
  useChapterReady("era", settled);

  const parseLetterboxdDate = (dateStr: string) => {
    if (!dateStr) return null;
    let date = new Date(dateStr);
    if (!isNaN(date.getTime())) return date;

    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const [month, day, year] = parts.map(Number); // MM/DD/YYYY
      return new Date(year, month - 1, day);
    }

    return null;
  };

  useEffect(() => {
    try {
    const stored = localStorage.getItem("watchedData");
    if (!stored) {
      setComfortDecade(null);
      return;
    }

    const watchedData = JSON.parse(stored) as any[];

    const films2026 = watchedData.filter((entry) => {
      const date = parseLetterboxdDate(entry["Date"]);
      return date?.getFullYear() === 2026;
    });

    const decadeCounts: Record<number, number> = {};

    for (const entry of films2026) {
      const rawYear = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];
      const yearNum = typeof rawYear === "string" ? parseInt(rawYear, 10) : Number(rawYear);

      if (!isNaN(yearNum) && yearNum > 1800 && yearNum <= 2026) {
        const decadeStart = Math.floor(yearNum / 10) * 10; // e.g. 2003 -> 2000
        decadeCounts[decadeStart] = (decadeCounts[decadeStart] || 0) + 1;
      }
    }

    const decades = Object.keys(decadeCounts).map((d) => parseInt(d, 10));
    if (decades.length === 0) {
      setComfortDecade(null);
      return;
    }

    // Pick the decade with the highest count; break ties by choosing the most recent decade
    decades.sort((a, b) => a - b);
    let bestDecade = decades[0];
    let bestCount = decadeCounts[bestDecade];

    for (const d of decades) {
      const count = decadeCounts[d];
      if (count > bestCount || (count === bestCount && d > bestDecade)) {
        bestDecade = d;
        bestCount = count;
      }
    }

    const label = `${bestDecade}s`;
    setComfortDecade(label);
    } catch {
      setComfortDecade(null);
    } finally {
      setSettled(true);
    }
  }, []);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <main className="relative min-h-screen bg-[#0f172a] text-white flex items-center justify-center overflow-hidden px-4 sm:px-6 py-8 sm:py-0">
      {/* Navigation arrows (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/age"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#0f172a] transition">
            <span className="translate-x-0 group-hover:-translate-x-1 transition-transform text-lg">
              &larr;
            </span>
          </span>
        </Link>
      </div>

      <div className="hidden sm:flex absolute inset-y-0 right-0 items-center pr-4 sm:pr-6">
        <Link
          href="/top-rated"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#0f172a] transition">
            <span className="translate-x-0 group-hover:translate-x-1 transition-transform text-lg">
              &rarr;
            </span>
          </span>
        </Link>
      </div>

      <div
        className={`max-w-3xl w-full flex flex-col items-center justify-center transform transition-all duration-700 ease-out ${
          isLoaded ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95"
        }`}
      >
        <h1 className="mb-6 text-center text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.18em] uppercase">
          Your Cinematic Comfort Zone
        </h1>

        {/* Poster-style card */}
        <div className="relative w-full max-w-md bg-white text-black rounded-3xl border border-black/10 shadow-[0_20px_60px_rgba(0,0,0,0.55)] px-8 py-10 sm:px-10 sm:py-12">
          <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-gray-500 mb-6 text-center">
            Most Watched Era · 2026
          </p>

          <div className="text-center space-y-3 sm:space-y-4">
            <p className="text-sm sm:text-base text-gray-700 uppercase tracking-[0.2em]">
              Your Comfort Zone Is
            </p>

            <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight">
              {comfortDecade ?? "Unknown Era"}
            </div>

            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Based on which decade you watched the most films from in 2026.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile prev/next buttons at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/age"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 text-white px-4 py-3 text-xs font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.4)] active:translate-y-[1px] transition-transform"
        >
          <span className="text-base">&larr;</span>
          <span>Previous</span>
        </Link>
        <Link
          href="/top-rated"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white text-[#0f172a] px-4 py-3 text-xs font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.6)] active:translate-y-[1px] transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}

