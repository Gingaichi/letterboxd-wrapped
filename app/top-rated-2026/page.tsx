 "use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { RatedFilmsSection } from "@/components/Results/RatedFilmsSection";
import { useChapterReady } from "@/lib/chapterReady";
import { useTopAndBottomRatedFilms2026Releases } from "@/lib/useTopAndBottomRatedFilms2026";

export default function TopRated2026ReleasesPage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const { topFilms, bottomFilms } = useTopAndBottomRatedFilms2026Releases();
  useChapterReady("releases", topFilms !== null && bottomFilms !== null);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <main className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden px-4 sm:px-6 py-8 sm:py-0">
      {/* Navigation arrows (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/top-rated"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-black transition">
            <span className="translate-x-0 group-hover:-translate-x-1 transition-transform text-lg">
              &larr;
            </span>
          </span>
        </Link>
      </div>

      <div className="hidden sm:flex absolute inset-y-0 right-0 items-center pr-4 sm:pr-6">
        <Link
          href="/cinema"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-black transition">
            <span className="translate-x-0 group-hover:translate-x-1 transition-transform text-lg">
              &rarr;
            </span>
          </span>
        </Link>
      </div>

      <div
        className={`max-w-5xl w-full flex flex-col items-center justify-center pb-24 sm:pb-0 transform transition-all duration-700 ease-out ${
          isLoaded ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95"
        }`}
      >
        <h1 className="mb-4 text-center text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.18em] uppercase">
          Your 2026 Releases
        </h1>
        <p className="mb-10 text-center text-sm sm:text-base text-gray-300">
          Your highest and lowest rated films that were released in 2026.
        </p>

        {topFilms === null && bottomFilms === null && <LetterboxLoader />}

        <div className="sm:hidden w-full space-y-5">
          <RatedFilmsSection
            title="Highest Rated · 2026 Releases"
            films={topFilms ?? []}
            variant="top"
            row
          />
          <RatedFilmsSection
            title="Lowest Rated · 2026 Releases"
            films={bottomFilms ?? []}
            variant="bottom"
            row
          />
        </div>

        {/* Desktop/Tablet: show full top & bottom sets */}
        <div className="hidden sm:block w-full space-y-8">
          <RatedFilmsSection
            title="Highest Rated · 2026 Releases"
            films={topFilms ?? []}
            variant="top"
          />
          <RatedFilmsSection
            title="Lowest Rated · 2026 Releases"
            films={bottomFilms ?? []}
            variant="bottom"
          />
        </div>
      </div>

      {/* Bottom prev/next buttons (all screen sizes) */}
      <div className="absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/top-rated"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 text-white px-4 py-3 text-xs font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.5)] active:translate-y-px transition-transform"
        >
          <span className="text-base">&larr;</span>
          <span>Previous</span>
        </Link>
        <Link
          href="/cinema"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white text-black px-4 py-3 text-xs font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.7)] active:translate-y-px transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}

