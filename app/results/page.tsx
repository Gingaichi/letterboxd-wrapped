"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import FilmsWatchedCard from "@/components/Results/FilmsWatchedCard";
import RoastCard from "@/components/Results/RoastCard";
import { signalChapterReady } from "@/lib/chapterReady";

export default function ResultsPage() {
  const [totalFilms, setTotalFilms] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [introReady, setIntroReady] = useState(false);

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
    const storedDiary = localStorage.getItem("diaryData");
    const storedWatchedFallback = !storedDiary ? localStorage.getItem("watchedData") : null;

    let filmsCount = 0;

    if (storedDiary || storedWatchedFallback) {
      const raw = JSON.parse(storedDiary ?? storedWatchedFallback!) as any[];

      const films2026 = raw.filter((entry) => {
        const date = parseLetterboxdDate(
          entry["Date"] ?? entry["Diary Date"] ?? entry["Watched Date"]
        );
        return date?.getFullYear() === 2026;
      });

      filmsCount = films2026.length;
      setTotalFilms(filmsCount);
    }

    const timer = setTimeout(() => setIntroReady(true), 1800);

    return () => clearTimeout(timer);
  }, []);

  const renderIntro = () => {
    let headline = "";
    let subline = "";

    if (totalFilms === 0) {
      headline = "In a year of cinema...";
      subline = "you let the credits roll without pressing play once.";
    } else if (totalFilms > 0 && totalFilms <= 10) {
      headline = `${totalFilms} film${totalFilms === 1 ? "" : "s"} in 2026.`;
      subline = "A quiet year at the movies — but every frame still counts.";
    } else if (totalFilms > 10 && totalFilms <= 50) {
      headline = `${totalFilms} films watched.`;
      subline = "Not just a hobby — a supporting role in your life story.";
    } else if (totalFilms > 50 && totalFilms <= 150) {
      headline = `${totalFilms} films devoured.`;
      subline = "Screens glowed, popcorn vanished, and the world blurred into aspect ratios.";
    } else {
      headline = `${totalFilms} films.`;
      subline = "This wasn’t a year. This was a full-blown cinematic saga.";
    }

    return (
      <div className="relative max-w-3xl w-full text-center space-y-6 sm:space-y-8">
        <p className="uppercase tracking-[0.4em] text-xs sm:text-sm text-white/60 animate-[fadeIn_800ms_ease-out_forwards]">
          Letterboxd · 2026
        </p>

        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight opacity-0 animate-[riseIn_900ms_ease-out_150ms_forwards]">
          {headline}
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-white/80 max-w-xl mx-auto opacity-0 animate-[fadeIn_900ms_ease-out_500ms_forwards]">
          {subline}
        </p>

        <p className="text-xs sm:text-sm text-white/60 pt-4 opacity-0 animate-[fadeIn_900ms_ease-out_900ms_forwards]">
          The projector hums. The lights dim.{" "}
          <span className="inline-block animate-pulse">Your year on film is about to begin.</span>
        </p>

        <button
          type="button"
          onClick={() => {
            setShowIntro(false);
            setIsLoaded(true);
            signalChapterReady("films");
          }}
          className={`rounded-full border px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-opacity duration-500 ${
            introReady ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          Let&apos;s begin
        </button>
      </div>
    );
  };

  return (
    <main className="relative min-h-screen bg-[#ff8000] text-white flex items-center justify-center px-4 sm:px-6 py-8 sm:py-0 overflow-hidden">
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes riseIn {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      {/* Intro overlay */}
      <div
        className={`absolute inset-0 z-20 flex min-h-full items-center justify-center px-6 sm:px-10 transition-opacity duration-700 ease-out ${
          showIntro ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[#050505] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_55%),radial-gradient(circle_at_bottom,rgba(255,128,0,0.4),transparent_55%)]" />

        <div className="absolute inset-0 opacity-25 mix-blend-screen">
          <div className="absolute inset-x-0 top-10 flex justify-between px-8">
            <div className="h-10 w-32 border border-white/40 rounded-sm flex items-center justify-around">
              <div className="h-6 w-1.5 bg-white/40 rounded-sm animate-pulse" />
              <div className="h-6 w-1.5 bg-white/40 rounded-sm animate-pulse delay-100" />
              <div className="h-6 w-1.5 bg-white/40 rounded-sm animate-pulse delay-200" />
            </div>
            <div className="h-10 w-32 border border-white/40 rounded-sm flex items-center justify-around">
              <div className="h-6 w-1.5 bg-white/40 rounded-sm animate-pulse delay-150" />
              <div className="h-6 w-1.5 bg-white/40 rounded-sm animate-pulse delay-250" />
              <div className="h-6 w-1.5 bg-white/40 rounded-sm animate-pulse delay-300" />
            </div>
          </div>
        </div>

        {renderIntro()}
      </div>
      {/* Film strip decorations */}
      <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-between px-6 opacity-20">
        <div className="h-12 w-40 border-2 border-white/60 rounded-sm flex items-center justify-around">
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
        </div>
        <div className="h-12 w-40 border-2 border-white/60 rounded-sm flex items-center justify-around">
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
          <div className="h-8 w-2 bg-white/60 rounded-sm" />
        </div>
      </div>

      {/* Navigation arrows */}
      <div className="absolute inset-y-0 left-0 flex items-center pl-4 sm:pl-6">
        <Link
          href="/wrapped"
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
          href="/directors"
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
        className={`max-w-2xl w-full text-center space-y-4 sm:space-y-8 md:space-y-12 transform transition-all duration-700 ease-out ${
          isLoaded ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95"
        }`}
      >
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-2 sm:mb-4">Your 2026 Wrapped</h1>
        <p className="text-white text-sm sm:text-base">Here's what your Letterboxd year looks like</p>

        <div className="w-16 sm:w-20 h-[2px] bg-white mx-auto opacity-40" />

        <FilmsWatchedCard totalFilms={totalFilms} />

        <RoastCard totalFilms={totalFilms} />
      </div>

      {/* Mobile next button at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 flex justify-center">
        <Link
          href="/directors"
          className="inline-flex items-center gap-2 rounded-full bg-white text-[#ff8000] px-6 py-3 text-sm font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.4)] active:translate-y-px transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}
