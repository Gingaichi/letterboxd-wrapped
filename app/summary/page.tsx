 "use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { useTopAndBottomRatedFilms2026 } from "@/lib/useTopAndBottomRatedFilms2026";
import type { CinemaStats, WatchedMovie } from "@/lib/cinemaStats";
import { calculateMostWatchedPeople } from "@/lib/cinemaStats";
import { useChapterReady } from "@/lib/chapterReady";

type PersonLabelProps = {
  label: string;
  person: CinemaStats["topActor"];
};

type TicketTheme = {
  paper: string;
  panel: string;
};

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

const getTicketTheme = (count: number | null): TicketTheme => {
  // Default "classic receipt paper"
  if (count == null) return { paper: "#fdf3e4", panel: "#0b1120" };

  if (count < 10) return { paper: "#f5f5f4", panel: "#0b1120" }; // stone
  if (count <= 20) return { paper: "#ecfeff", panel: "#042f2e" }; // cyan
  if (count <= 30) return { paper: "#eff6ff", panel: "#0b1b3a" }; // blue
  if (count <= 40) return { paper: "#f5f3ff", panel: "#1f1639" }; // violet
  if (count <= 50) return { paper: "#fff7ed", panel: "#3b1d0a" }; // orange
  if (count <= 60) return { paper: "#fefce8", panel: "#2b2a08" }; // yellow
  if (count <= 70) return { paper: "#f0fdf4", panel: "#052e16" }; // green
  if (count <= 80) return { paper: "#f0fdfa", panel: "#042f2e" }; // teal
  if (count <= 90) return { paper: "#fff1f2", panel: "#3b0a12" }; // rose
  if (count < 100) return { paper: "#fdf4ff", panel: "#2a1033" }; // (fills 90–99 gap) fuchsia
  if (count <= 130) return { paper: "#eef2ff", panel: "#111827" }; // indigo
  if (count <= 150) return { paper: "#fae8ff", panel: "#2a1033" }; // purple
  if (count <= 170) return { paper: "#ecfdf5", panel: "#052e16" }; // emerald
  if (count < 200) return { paper: "#ffe4e6", panel: "#3b0a12" }; // red-ish

  // Special tiers
  if (count < 250) return { paper: "#f2dfc9", panel: "#2b1b10" }; // bronze
  if (count < 300) return { paper: "#eef2f7", panel: "#111827" }; // silver
  return { paper: "#fff1b8", panel: "#3b2f0a" }; // gold ticket (300+)
};

const PersonLabel = ({ label, person }: PersonLabelProps) => {
  return (
    <div className="text-[0.7rem] sm:text-sm text-gray-900">
      <p className="font-medium text-gray-600">{label}</p>
      <p className="mt-0.5 sm:mt-1 sm:text-right">
        {person ? (
          <span className="inline-flex flex-wrap gap-x-1">
            <span>{person.name}</span>
            <span className="text-[0.7rem] text-gray-500">
              ({person.count} film{person.count === 1 ? "" : "s"})
            </span>
          </span>
        ) : (
          "Not enough data"
        )}
      </p>
    </div>
  );
};

export default function SummaryTicketPage() {
  const [totalFilms, setTotalFilms] = useState<number | null>(null);
  const [cinemaStats, setCinemaStats] = useState<CinemaStats | null>(null);
  const [peopleReady, setPeopleReady] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [introHidden, setIntroHidden] = useState(false);

  const introRef = useRef<HTMLDivElement | null>(null);
  const ticketRef = useRef<HTMLDivElement | null>(null);

  const { topFilms, bottomFilms } = useTopAndBottomRatedFilms2026();
  const theme = getTicketTheme(totalFilms);
  useChapterReady("ticket", introHidden && peopleReady && topFilms !== null);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!introRef.current || !ticketRef.current) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      gsap.set(introRef.current, { autoAlpha: 0 });
      gsap.set(ticketRef.current, { autoAlpha: 1, y: 0, scale: 1 });
      setIntroHidden(true);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(introRef.current, { autoAlpha: 0, y: 10 });
      gsap.set(ticketRef.current, { autoAlpha: 0, y: 26, scale: 0.98 });

      const tl = gsap.timeline();
      tl.to(introRef.current, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" })
        .to({}, { duration: 4.4 })
        .to(introRef.current, { autoAlpha: 0, y: -8, duration: 0.6, ease: "power2.inOut" })
        .to(ticketRef.current, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" }, "-=0.1")
        .add(() => setIntroHidden(true));
    });

    return () => {
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedDiary = window.localStorage.getItem("diaryData");
    const storedWatchedFallback = !storedDiary
      ? window.localStorage.getItem("watchedData")
      : null;

    if (!storedDiary && !storedWatchedFallback) {
      setTotalFilms(null);
      return;
    }

    try {
      const raw = JSON.parse(storedDiary ?? storedWatchedFallback!) as any[];
      const films2026 = raw.filter((entry) => {
        const date = parseLetterboxdDate(
          entry["Date"] ?? entry["Diary Date"] ?? entry["Watched Date"]
        );
        return date?.getFullYear() === 2026;
      });
      setTotalFilms(films2026.length);
    } catch {
      setTotalFilms(null);
    }
  }, []);

  useEffect(() => {
    const loadPeople = async () => {
      try {
        if (typeof window === "undefined") return;

        const storedDiary = window.localStorage.getItem("diaryData");
        const storedWatchedFallback = !storedDiary
          ? window.localStorage.getItem("watchedData")
          : null;

        if (!storedDiary && !storedWatchedFallback) {
          setCinemaStats(null);
          return;
        }

        const raw = JSON.parse(storedDiary ?? storedWatchedFallback!) as any[];
        const movies2026: WatchedMovie[] = [];

        for (const entry of raw) {
          const date = parseLetterboxdDate(
            entry["Date"] ?? entry["Diary Date"] ?? entry["Watched Date"]
          );
          if (!date || date.getFullYear() !== 2026) continue;

          const titleRaw =
            entry["Name"] ??
            entry["Film"] ??
            entry["Title"] ??
            entry["Movie"];
          const yearRaw =
            entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];

          const title =
            typeof titleRaw === "string"
              ? titleRaw.trim()
              : String(titleRaw ?? "");
          const year =
            typeof yearRaw === "number"
              ? yearRaw
              : typeof yearRaw === "string"
              ? parseInt(yearRaw, 10)
              : NaN;

          if (!title || !Number.isFinite(year)) continue;

          movies2026.push({
            title,
            year,
          });
        }

        if (movies2026.length === 0) {
          setCinemaStats(null);
          return;
        }

        const stats = await calculateMostWatchedPeople(movies2026);
        setCinemaStats(stats);
      } catch {
        setCinemaStats(null);
      } finally {
        setPeopleReady(true);
      }
    };

    loadPeople();
  }, []);

  const favouriteFilm = topFilms && topFilms.length > 0 ? topFilms[0] : null;

  const favouriteMovies = topFilms ?? [];
  const leastFavouriteMovies = bottomFilms ?? [];

  return (
    <main className="relative min-h-screen bg-[#020617] text-white flex items-start sm:items-center justify-center overflow-x-hidden overflow-y-auto px-4 sm:px-6 py-8 sm:py-0">
      {!introHidden && (
        <div
          ref={introRef}
          className="absolute inset-0 z-20 flex items-center justify-center px-6 text-center"
        >
          <div className="max-w-2xl">
            <p className="text-[0.65rem] sm:text-xs uppercase tracking-[0.35em] text-white/70 mb-4">
              Thanks for watching
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold leading-snug">
              This is the end of your wrapped, hope you continue watching movies, here is your final year ticket
            </h2>
          </div>
        </div>
      )}

      {/* Navigation arrow back to rewatches (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/rewatches"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#020617] transition">
            <span className="translate-x-0 group-hover:-translate-x-1 transition-transform text-lg">
              &larr;
            </span>
          </span>
        </Link>
      </div>

      <div className="hidden sm:flex absolute inset-y-0 right-0 items-center pr-4 sm:pr-6">
        <Link href="/end" className="group inline-flex items-center justify-center">
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#020617] transition">
            <span className="translate-x-0 group-hover:translate-x-1 transition-transform text-lg">
              &rarr;
            </span>
          </span>
        </Link>
      </div>

      <div
        ref={ticketRef}
        className={`max-w-5xl w-full pb-24 sm:pb-0 transform transition-all duration-700 ease-out ${
          isLoaded ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95"
        }`}
      >
        <div
          className="year-ticket relative text-black rounded-[28px] border border-black/10 shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden"
          style={{ backgroundColor: theme.paper }}
        >
          {/* Perforated edge */}
          <div className="pointer-events-none absolute inset-y-6 -left-4 w-8 flex flex-col justify-between">
            <div className="h-6 w-6 rounded-full border border-black/10 bg-[#020617]" />
            <div className="h-6 w-6 rounded-full border border-black/10 bg-[#020617]" />
          </div>
          <div className="pointer-events-none absolute inset-y-6 -right-4 w-8 flex flex-col justify-between">
            <div className="h-6 w-6 rounded-full border border-black/10 bg-[#020617]" />
            <div className="h-6 w-6 rounded-full border border-black/10 bg-[#020617]" />
          </div>

          {/* Ticket content */}
          <div className="flex flex-row">
            {/* Left: stats */}
            <div className="min-w-0 flex-1 px-4 sm:px-8 py-5 sm:py-8 border-r border-black/10 space-y-4 sm:space-y-6">
              <div className="flex items-baseline justify-between gap-3 sm:gap-4">
                <div>
                  <p className="text-[0.6rem] sm:text-xs uppercase tracking-[0.28em] sm:tracking-[0.35em] text-gray-500">
                    Letterboxd · 2026
                  </p>
                  <h1 className="mt-1.5 sm:mt-2 text-lg sm:text-3xl md:text-4xl font-bold tracking-widest sm:tracking-[0.12em] uppercase">
                    Year-End Ticket
                  </h1>
                </div>
                <div className="text-right">
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] text-gray-500">
                    Total Films
                  </p>
                  <p className="text-lg sm:text-2xl font-semibold">
                    {totalFilms !== null ? totalFilms : "--"}
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-linear-to-r from-transparent via-black/15 to-transparent" />

              <div className="space-y-2 sm:space-y-3">
                <PersonLabel
                  label="Most Watched Director"
                  person={cinemaStats?.topDirector ?? null}
                />
                <PersonLabel
                  label="Favourite Actor"
                  person={cinemaStats?.topActor ?? null}
                />
                <PersonLabel
                  label="Favourite Actress"
                  person={cinemaStats?.topActress ?? null}
                />
              </div>

              <div className="h-px w-full bg-linear-to-r from-transparent via-black/15 to-transparent" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                <div>
                  <p className="mb-1 text-[0.6rem] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.25em] text-gray-500">
                    Favourite Movies Watched
                  </p>
                  {favouriteMovies.length === 0 ? (
                    <p className="text-xs sm:text-sm text-gray-600">
                      No rated films from 2026 found.
                    </p>
                  ) : (
                    <>
                      {/* Compact list on mobile (top 3) */}
                      <ul className="space-y-1.5 sm:hidden">
                        {favouriteMovies.slice(0, 3).map((film) => (
                          <li
                            key={`${film.title}-${film.year}-${film.rating}-fav-mobile`}
                            className="flex justify-between gap-2 text-[0.7rem]"
                          >
                            <span className="truncate">{film.title}</span>
                            <span className="shrink-0 text-gray-600">
                              {film.rating.toFixed(1)}★
                            </span>
                          </li>
                        ))}
                      </ul>
                      {/* Full list on sm+ (top 5) */}
                      <ul className="hidden sm:block space-y-1.5">
                        {favouriteMovies.slice(0, 5).map((film) => (
                          <li
                            key={`${film.title}-${film.year}-${film.rating}-fav`}
                            className="flex justify-between gap-2 text-sm"
                          >
                            <span className="truncate">{film.title}</span>
                            <span className="shrink-0 text-gray-600">
                              {film.rating.toFixed(1)}★
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                <div>
                  <p className="mb-1 text-[0.6rem] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.25em] text-gray-500">
                    Least Favourite Movies
                  </p>
                  {leastFavouriteMovies.length === 0 ? (
                    <p className="text-xs sm:text-sm text-gray-600">
                      No rated films from 2026 found.
                    </p>
                  ) : (
                    <>
                      {/* Compact list on mobile (top 3) */}
                      <ul className="space-y-1.5 sm:hidden">
                        {leastFavouriteMovies.slice(0, 3).map((film) => (
                          <li
                            key={`${film.title}-${film.year}-${film.rating}-least-mobile`}
                            className="flex justify-between gap-2 text-[0.7rem]"
                          >
                            <span className="truncate">{film.title}</span>
                            <span className="shrink-0 text-gray-600">
                              {film.rating.toFixed(1)}★
                            </span>
                          </li>
                        ))}
                      </ul>
                      {/* Full list on sm+ (top 5) */}
                      <ul className="hidden sm:block space-y-1.5">
                        {leastFavouriteMovies.slice(0, 5).map((film) => (
                          <li
                            key={`${film.title}-${film.year}-${film.rating}-least`}
                            className="flex justify-between gap-2 text-sm"
                          >
                            <span className="truncate">{film.title}</span>
                            <span className="shrink-0 text-gray-600">
                              {film.rating.toFixed(1)}★
                            </span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right: favourite film with poster */}
            <div
              className="year-ticket-side flex w-40 flex-col justify-between px-3 py-5 text-white sm:w-72 sm:px-7 sm:py-8 lg:w-80"
              style={{ backgroundColor: theme.panel }}
            >
              <div>
                <p className="text-[0.6rem] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.28em] text-gray-200/80 mb-2 sm:mb-3">
                  Favourite Movie Watched
                </p>
                {favouriteFilm ? (
                  <>
                    <div className="mb-4 w-full overflow-hidden rounded-2xl flex items-center justify-center">
                      {favouriteFilm.posterUrl ? (
                        <img
                          src={favouriteFilm.posterUrl}
                          alt={favouriteFilm.title}
                          className="w-full h-40 sm:h-80 object-contain"
                        />
                      ) : (
                        <div className="h-40 flex items-center justify-center text-gray-500 text-xs sm:text-sm">
                          Poster not available
                        </div>
                      )}
                    </div>
                    <h2 className="text-sm sm:text-xl font-semibold leading-snug">
                      {favouriteFilm.title}
                    </h2>
                    <p className="mt-1 text-[0.7rem] sm:text-sm text-gray-200/80">
                      {favouriteFilm.year ?? "Year unknown"} ·{" "}
                      {favouriteFilm.rating.toFixed(1)}★
                    </p>
                  </>
                ) : (
                  <p className="text-xs sm:text-sm text-gray-200/80">
                    We couldn&apos;t find a favourite movie from your 2026 ratings.
                  </p>
                )}
              </div>

              <div className="mt-4 sm:mt-6 border-t border-white/10 pt-3 sm:pt-4 text-[0.6rem] sm:text-xs text-gray-200/70 flex items-center justify-between">
                <span className="tracking-[0.22em] uppercase">
                  Admit One · 2026
                </span>
                <span className="font-mono text-[0.6rem]">
                  LBX-WRAPPED
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile prev/next buttons at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/rewatches"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 text-white px-4 py-3 text-xs font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.5)] active:translate-y-px transition-transform"
        >
          <span className="text-base">&larr;</span>
          <span>Previous</span>
        </Link>
        <Link
          href="/end"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white text-[#020617] px-4 py-3 text-xs font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.7)] active:translate-y-px transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}

