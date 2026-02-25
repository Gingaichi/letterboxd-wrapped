"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CinemaStats, WatchedMovie } from "@/lib/cinemaStats";
import { calculateMostWatchedPeople } from "@/lib/cinemaStats";
import { searchPerson } from "@/lib/tmdb";

interface PersonWithImage {
  roleLabel: string;
  name: string;
  count: number;
  profileUrl: string | null;
}

const buildProfileUrl = (profilePath: string | null): string | null => {
  if (!profilePath) return null;
  return `https://image.tmdb.org/t/p/w500${profilePath}`;
};

export default function CinemaPeoplePage() {
  const [stats, setStats] = useState<CinemaStats | null>(null);
  const [peopleWithImages, setPeopleWithImages] = useState<PersonWithImage[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (typeof window === "undefined") return;

        const stored = window.localStorage.getItem("watchedData");
        if (!stored) {
          setStats(null);
          setPeopleWithImages(null);
          return;
        }

        const raw = JSON.parse(stored) as any[];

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

        const movies2025: WatchedMovie[] = [];

        for (const entry of raw) {
          const date = parseLetterboxdDate(entry["Date"]);
          if (!date || date.getFullYear() !== 2025) continue;

          const titleRaw =
            entry["Name"] ??
            entry["Film"] ??
            entry["Title"] ??
            entry["Movie"];
          const yearRaw = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];

          const title = typeof titleRaw === "string" ? titleRaw.trim() : String(titleRaw ?? "");
          const year =
            typeof yearRaw === "number"
              ? yearRaw
              : typeof yearRaw === "string"
              ? parseInt(yearRaw, 10)
              : NaN;

          if (!title || !Number.isFinite(year)) continue;

          movies2025.push({
            title,
            year,
          });
        }

        if (movies2025.length === 0) {
          setStats(null);
          setPeopleWithImages(null);
          return;
        }

        const computed = await calculateMostWatchedPeople(movies2025);
        setStats(computed);

        const roles: Array<{ roleLabel: string; person: CinemaStats["topActor"] }> = [
          { roleLabel: "Most Watched Actor", person: computed.topActor },
          { roleLabel: "Most Watched Actress", person: computed.topActress },
          { roleLabel: "Most Watched Director", person: computed.topDirector },
        ];

        const withImages: PersonWithImage[] = [];

        await Promise.all(
          roles.map(async ({ roleLabel, person }) => {
            if (!person) return;
            const personSearch = await searchPerson(person.name);
            const profileUrl = buildProfileUrl(personSearch?.profilePath ?? null);
            withImages.push({
              roleLabel,
              name: person.name,
              count: person.count,
              profileUrl,
            });
          })
        );

        setPeopleWithImages(withImages);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const hasAnyStats =
    stats &&
    (stats.topActor !== null || stats.topActress !== null || stats.topDirector !== null);

  return (
    <main className="relative min-h-screen bg-[#020617] text-white flex items-center justify-center overflow-hidden px-4 sm:px-6 py-8 sm:py-0">
      {/* Navigation arrows (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/top-rated-2025"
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
        <Link
          href="/rewatches"
          className="group inline-flex items-center justify-center"
        >
          <span className="relative inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/60 bg-white/10 group-hover:bg-white group-hover:text-[#020617] transition">
            <span className="translate-x-0 group-hover:translate-x-1 transition-transform text-lg">
              &rarr;
            </span>
          </span>
        </Link>
      </div>

      <div className="max-w-4xl w-full text-center space-y-8 sm:space-y-10 pb-24 sm:pb-0">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.18em] uppercase">
            Your Most Watched People
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300">
            The faces behind your 2025 watchlist, based on your Letterboxd diary.
          </p>
        </div>

        {!hasAnyStats && !loading && (
          <p className="text-gray-500 text-sm sm:text-base">
            We couldn&apos;t find any people data from your 2025 watches.
          </p>
        )}

        {loading && (
          <p className="text-gray-400 text-sm sm:text-base animate-pulse">
            Crunching your cinematic entourage...
          </p>
        )}

        {peopleWithImages && peopleWithImages.length > 0 && (
          <>
            {/* Mobile: single column layout */}
            <div className="grid grid-cols-1 gap-6 sm:hidden">
              {peopleWithImages.map((person) => (
                <div
                  key={`${person.roleLabel}-mobile`}
                  className="relative bg-neutral-900 rounded-3xl border border-white/10 shadow-[0_18px_45px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col items-center px-6 py-7"
                >
                  <p className="text-[0.65rem] uppercase tracking-[0.22em] text-gray-400 mb-4">
                    {person.roleLabel}
                  </p>

                  <div className="mb-4 h-24 w-24 rounded-full overflow-hidden border border-white/20 bg-neutral-800 flex items-center justify-center">
                    {person.profileUrl ? (
                      <img
                        src={person.profileUrl}
                        alt={person.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-xl font-semibold text-gray-300">
                        {person.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-semibold mb-1">{person.name}</h2>
                  <p className="text-[0.7rem] text-gray-400">
                    From <span className="font-semibold">{person.count}</span> of your 2025
                    watches
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop/Tablet: original 3-column layout */}
            <div className="hidden sm:grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {peopleWithImages.map((person) => (
                <div
                  key={person.roleLabel}
                  className="relative bg-neutral-900 rounded-3xl border border-white/10 shadow-[0_18px_45px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col items-center px-6 py-7 sm:px-7 sm:py-8"
                >
                  <p className="text-[0.65rem] sm:text-xs uppercase tracking-[0.22em] text-gray-400 mb-4">
                    {person.roleLabel}
                  </p>

                  <div className="mb-4 h-28 w-28 sm:h-32 sm:w-32 rounded-full overflow-hidden border border-white/20 bg-neutral-800 flex items-center justify-center">
                    {person.profileUrl ? (
                      <img
                        src={person.profileUrl}
                        alt={person.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-xl sm:text-2xl font-semibold text-gray-300">
                        {person.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg sm:text-xl font-semibold mb-1">{person.name}</h2>
                  <p className="text-xs sm:text-sm text-gray-400">
                    From <span className="font-semibold">{person.count}</span> of your 2025
                    watches
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Mobile prev/next buttons at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/top-rated-2025"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 text-white px-4 py-3 text-xs font-semibold shadow-[0_8px_20px_rgba(0,0,0,0.5)] active:translate-y-px transition-transform"
        >
          <span className="text-base">&larr;</span>
          <span>Previous</span>
        </Link>
        <Link
          href="/rewatches"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white text-[#020617] px-4 py-3 text-xs font-semibold shadow-[0_10px_30px_rgba(0,0,0,0.7)] active:translate-y-px transition-transform"
        >
          <span>Next</span>
          <span className="text-base">&rarr;</span>
        </Link>
      </div>
    </main>
  );
}

