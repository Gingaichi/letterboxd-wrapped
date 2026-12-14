"use client";

import type { RatedFilmWithPoster } from "@/lib/useTopAndBottomRatedFilms";

interface RatedFilmsSectionProps {
  title: string;
  films: RatedFilmWithPoster[];
  variant: "top" | "bottom";
  compact?: boolean;
  row?: boolean;
}

export function RatedFilmsSection({ title, films, variant, compact = false, row = false }: RatedFilmsSectionProps) {
  if (!films || films.length === 0) return null;

  return (
    <div className={`w-full ${variant === "top" && !compact ? "mb-10" : ""}`}>
      <h2
        className={`text-center uppercase text-gray-300 ${
          row || compact
            ? "mb-2 text-[0.65rem] tracking-[0.18em]"
            : "mb-4 text-sm sm:text-base tracking-[0.22em]"
        }`}
      >
        {title}
      </h2>
      <div
        className={
          row
            ? "flex w-full gap-1.5"
            : compact
              ? "mx-auto grid w-[72%] max-w-[16rem] grid-cols-2 gap-2"
              : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-6"
        }
      >
        {films.map((film, index) => (
          <div
            key={`${variant}-${film.title}-${film.year ?? "unknown"}-${index}`}
            className={
              row
                ? "flex min-w-0 flex-1 flex-col"
                : `relative overflow-hidden border border-white/10 bg-neutral-900 ${
                    compact
                      ? "rounded-lg shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
                      : "rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.7)]"
                  }`
            }
          >
            <div className={row ? "relative aspect-[5/9] overflow-hidden rounded-md border border-white/10" : "contents"}>
            {film.posterUrl ? (
              <img
                src={film.posterUrl}
                alt={film.title}
                className={row ? "absolute inset-0 h-full w-full object-cover" : "h-full w-full object-cover"}
              />
            ) : (
              <div
                className={`flex w-full items-center justify-center bg-neutral-800 px-2 text-center text-gray-400 ${
                  row ? "h-full text-[0.5rem]" : compact ? "h-28 text-[0.6rem]" : "h-48 px-3 text-xs sm:h-56 sm:text-sm"
                }`}
              >
                Poster not available
              </div>
            )}
            <div
              className={`absolute flex items-center justify-center rounded-full bg-white font-bold text-black ${
                row
                  ? "left-0.5 top-0.5 h-4 w-4 text-[0.5rem]"
                  : compact
                    ? "left-1 top-1 h-5 w-5 text-[0.6rem]"
                    : "left-2 top-2 h-7 w-7 text-xs sm:h-8 sm:w-8"
              }`}
            >
              {index + 1}
            </div>
            </div>
            <div
              className={
                row
                  ? "mt-1"
                  : `absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent ${
                      compact ? "p-1.5" : "p-3 sm:p-4"
                    }`
              }
            >
              <p
                className={`font-semibold leading-snug ${
                  row ? "text-[0.62rem]" : compact ? "truncate text-[0.62rem]" : "truncate text-xs sm:text-sm"
                }`}
              >
                {film.title}
              </p>
              <p
                className={`flex items-center justify-between text-gray-300 ${
                  row ? "mt-0.5 text-[0.45rem]" : compact ? "mt-0.5 text-[0.55rem]" : "mt-1 text-[0.65rem] sm:text-xs"
                }`}
              >
                <span className={row ? "min-w-0 truncate" : ""}>{film.year ?? (row ? "—" : "Year unknown")}</span>
                <span className="font-semibold">{film.rating.toFixed(1)}★</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

