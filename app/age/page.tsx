"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useChapterReady } from "@/lib/chapterReady";

export default function CinemaAgePage() {
  const [cinemaAge, setCinemaAge] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [settled, setSettled] = useState(false);
  useChapterReady("age", settled);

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
      setCinemaAge(null);
      return;
    }

    const watchedData = JSON.parse(stored) as any[];

    const films2026 = watchedData.filter((entry) => {
      const date = parseLetterboxdDate(entry["Date"]);
      return date?.getFullYear() === 2026;
    });

    const years: number[] = [];

    for (const entry of films2026) {
      const rawYear = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];
      const yearNum = typeof rawYear === "string" ? parseInt(rawYear, 10) : Number(rawYear);
      if (!isNaN(yearNum) && yearNum > 1800 && yearNum <= 2026) {
        years.push(yearNum);
      }
    }

    if (years.length === 0) {
      setCinemaAge(null);
      return;
    }

    const oldestYear = Math.min(...years);
    const age = 2026 - oldestYear;

    setCinemaAge(Math.max(0, Math.round(age)));
    } catch {
      setCinemaAge(null);
    } finally {
      setSettled(true);
    }
  }, []);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const ageComment = (() => {
    if (cinemaAge === null) {
      return "We couldn’t quite pin down your cinematic timeline for 2026.";
    }

    if (cinemaAge <= 10) {
      return "Your watchlist is fresh out of the oven — you’re living in the now.";
    }

    if (cinemaAge <= 30) {
      return "You balance new releases with a healthy respect for the modern classics.";
    }

    if (cinemaAge <= 60) {
      return "Your heart’s in the golden age — grain, glamour, and grand stories.";
    }

    return "You don’t watch movies. You excavate history from the archives of cinema.";
  })();

  return (
    <main className="relative min-h-screen bg-[#00e054] text-black flex items-center justify-center overflow-hidden px-4 sm:px-6 py-8 sm:py-0">
      {/* Background styling */}
      <div className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply">
        <div className="absolute inset-y-0 left-[-10%] w-1/2 rotate-[-8deg] bg-gradient-to-br from-black/10 via-transparent to-black/25" />
        <div className="absolute inset-y-0 right-[-10%] w-1/2 rotate-[8deg] bg-gradient-to-tl from-black/15 via-transparent to-black/30" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-between px-8 opacity-30">
        <div className="h-10 w-32 border border-black/40 rounded-sm flex items-center justify-around bg-black/5 backdrop-blur-sm">
          <div className="h-6 w-1.5 bg-black/40 rounded-sm" />
          <div className="h-6 w-1.5 bg-black/40 rounded-sm" />
          <div className="h-6 w-1.5 bg-black/40 rounded-sm" />
        </div>
        <div className="h-10 w-32 border border-black/40 rounded-sm flex items-center justify-around bg-black/5 backdrop-blur-sm">
          <div className="h-6 w-1.5 bg-black/40 rounded-sm" />
          <div className="h-6 w-1.5 bg-black/40 rounded-sm" />
          <div className="h-6 w-1.5 bg-black/40 rounded-sm" />
        </div>
      </div>
      {/* Navigation arrows (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/badges"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-black/60 bg-black/10 group-hover:bg-black group-hover:text-[#00e054] transition">
            <span className="translate-x-0 group-hover:-translate-x-1 transition-transform text-lg">
              &larr;
            </span>
          </span>
        </Link>
      </div>

      <div className="hidden sm:flex absolute inset-y-0 right-0 items-center pr-4 sm:pr-6">
        <Link
          href="/comfort"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-black/60 bg-black/10 group-hover:bg-black group-hover:text-[#00e054] transition">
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
        <h1 className="mb-6 text-center text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.15em] uppercase">
          Your Age in Cinema
        </h1>

        {/* Poster-style card */}
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          className="group relative w-full max-w-md focus:outline-none [perspective:1200px]"
        >
          <div className="relative w-full h-[320px] sm:h-[340px] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.35)] overflow-hidden transition-transform duration-300 ease-out group-hover:-translate-y-1 group-active:translate-y-px group-hover:shadow-[0_26px_80px_rgba(0,0,0,0.5)]">
            <div
              className="absolute inset-0 rounded-3xl border border-black/10"
              style={{
                transformStyle: "preserve-3d",
                transition: "transform 0.6s ease",
                transform: revealed ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* Front face */}
              <div
                className="absolute inset-0 bg-white text-black px-8 py-10 sm:px-10 sm:py-12"
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top,_#ffffff,_transparent_55%)]" />
                <div className="relative flex flex-col items-center justify-center space-y-4 sm:space-y-5 text-center">
              
                  <p className="text-base sm:text-lg font-semibold tracking-wide">
                    Click to reveal your age in cinema
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 max-w-xs">
                    Based on the era of movies you watched the most in 2026.
                  </p>
                  <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-gray-100 px-4 py-2 text-[0.7rem] sm:text-xs font-semibold tracking-[0.18em] uppercase text-gray-700 group-hover:bg-black group-hover:text-white transition-colors">
                    Click me to reveal your age
                  </span>
                </div>
              </div>

              {/* Back face */}
              <div
                className="absolute inset-0 bg-white text-black px-8 py-10 sm:px-10 sm:py-12"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top,_#ffffff,_transparent_55%)]" />
                <div className="relative text-center space-y-3 sm:space-y-4">
                  <p className="text-sm sm:text-base text-gray-700 uppercase tracking-[0.18em]">
                    You are
                  </p>

                  <div className="text-6xl sm:text-7xl md:text-8xl font-extrabold leading-none">
                    {cinemaAge !== null ? cinemaAge : "--"}
                  </div>

                  <p className="text-xs sm:text-sm text-gray-600 uppercase tracking-[0.18em]">
                    Years Old in Cinema
                  </p>

                  

                  <p className="mt-3 text-xs sm:text-sm text-gray-800 max-w-sm mx-auto">
                    {ageComment}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Mobile prev/next buttons at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/badges"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-black/20 bg-black/5 text-black px-4 py-3 text-xs font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.25)] active:translate-y-px transition-transform"
        >
          <span className="text-base">&larr;</span>
          <span>Previous</span>
        </Link>
        <Link
          href="/comfort"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-black text-[#00e054] px-4 py-3 text-xs font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.4)] active:translate-y-px transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}

