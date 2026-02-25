"use client";

import type { RatedFilmWithPoster } from "@/lib/useTopAndBottomRatedFilms";

interface RatedFilmsSectionProps {
  title: string;
  films: RatedFilmWithPoster[];
  variant: "top" | "bottom";
}

export function RatedFilmsSection({ title, films, variant }: RatedFilmsSectionProps) {
  if (!films || films.length === 0) return null;

  return (
    <div className={`w-full ${variant === "top" ? "mb-10" : ""}`}>
      <h2 className="mb-4 text-center text-sm sm:text-base tracking-[0.22em] uppercase text-gray-300">
        {title}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-6">
        {films.map((film, index) => (
          <div
            key={`${variant}-${film.title}-${film.year ?? "unknown"}-${index}`}
            className="relative bg-neutral-900 rounded-2xl overflow-hidden border border-white/10 shadow-[0_15px_35px_rgba(0,0,0,0.7)]"
          >
            {film.posterUrl ? (
              <img
                src={film.posterUrl}
                alt={film.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-48 sm:h-56 flex items-center justify-center bg-neutral-800 text-xs sm:text-sm text-gray-400 px-3 text-center">
                Poster not available
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 sm:p-4">
              <p className="text-xs sm:text-sm font-semibold truncate">
                {film.title}
              </p>
              <p className="mt-1 text-[0.65rem] sm:text-xs text-gray-300 flex items-center justify-between">
                <span>{film.year ?? "Year unknown"}</span>
                <span className="font-semibold">{film.rating.toFixed(1)}★</span>
              </p>
            </div>

            <div className="absolute top-2 left-2 h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-white text-black flex items-center justify-center text-xs font-bold">
              {index + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

