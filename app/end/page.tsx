"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { buildRecommendations, type FilmRecommendation } from "@/lib/recommendations";

const X_URL = "https://x.com/kxreeda";

const REC_ROW_CSS = `
.rec-row {
  display: flex;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  gap: 0.75rem;
  margin-top: 1.25rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  padding-bottom: 0.25rem;
  touch-action: pan-x pan-y;
}
.rec-row > li {
  flex: 0 0 34%;
  min-width: 0;
  scroll-snap-align: start;
}
.rec-row .rec-poster {
  aspect-ratio: 2 / 3;
}
@media (min-width: 640px) {
  .rec-row {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 1.25rem;
    margin-top: 2rem;
    overflow: visible;
    scroll-snap-type: none;
  }
  .rec-row > li {
    flex: none;
  }
}
`;

export default function WrappedEndPage() {
  const [films, setFilms] = useState<FilmRecommendation[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const diaryRaw = window.localStorage.getItem("diaryData");
        const watchedRaw = window.localStorage.getItem("watchedData");
        const diary = diaryRaw ? (JSON.parse(diaryRaw) as Record<string, unknown>[]) : [];
        const watched = watchedRaw ? (JSON.parse(watchedRaw) as Record<string, unknown>[]) : [];
        const next = await buildRecommendations(diary, watched);
        if (!cancelled) setFilms(next);
      } catch {
        if (!cancelled) setFilms([]);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const replay = () => {
    const reduce =
      typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const credits = document.querySelector('.story-beat[data-look="credits"]');
    if (credits) {
      credits.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return;
    }
    window.location.href = "/wrapped";
  };

  return (
    <main className="relative flex min-h-screen w-full min-w-0 items-start justify-center bg-[#061525] px-4 py-16 sm:px-6 sm:py-20">
      <style>{REC_ROW_CSS}</style>
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link href="/summary" className="group inline-flex items-center justify-center">
          <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/10 transition group-hover:bg-white group-hover:text-[#020617] sm:h-12 sm:w-12">
            <span className="text-lg transition-transform group-hover:-translate-x-1">&larr;</span>
          </span>
        </Link>
      </div>

      <div className="mx-auto w-full min-w-0 max-w-5xl pb-24 text-center sm:pb-8">
        <h1 className="mx-auto max-w-2xl text-2xl leading-tight sm:text-4xl">
          Here are some film recommendations based on your wrapped
        </h1>

        {films === null && <LetterboxLoader className="mt-8" label="Finding films you have not seen" />}

        {films && films.length === 0 && (
          <p className="mx-auto mt-8 max-w-md text-sm">
            Nothing new turned up from this year&apos;s diary. Your watchlist may already be ahead of us.
          </p>
        )}

        {films && films.length > 0 && (
          <ul className="rec-row text-left">
              {films.map((film) => (
                <li key={film.id}>
                  <div className="rec-poster overflow-hidden rounded-lg border sm:rounded-xl">
                    {film.posterUrl ? (
                      <img src={film.posterUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center px-2 text-center text-[0.6rem]">No poster</div>
                    )}
                  </div>
                  <p className="mt-1.5 text-[0.65rem] leading-snug sm:mt-2 sm:text-sm">{film.title}</p>
                  {film.year != null && <p className="text-[0.6rem] opacity-70 sm:text-xs">{film.year}</p>}
                  <p className="mt-1 text-[0.6rem] leading-snug opacity-80 sm:text-xs">{film.reason}</p>
                </li>
              ))}
          </ul>
        )}

        <div className="mt-12 flex flex-col items-center gap-4">
          <a
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="dev-follow text-sm underline underline-offset-4"
          >
            follow the developer, @kxreeda on X
          </a>
          <button
            type="button"
            onClick={replay}
            className="rounded-full border px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Replay your wrapped
          </button>
        </div>
      </div>
    </main>
  );
}
