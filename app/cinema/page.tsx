"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { useChapterReady } from "@/lib/chapterReady";
import type { CinemaStats, WatchedMovie } from "@/lib/cinemaStats";
import { calculateMostWatchedPeople } from "@/lib/cinemaStats";
import { searchPerson } from "@/lib/tmdb";

interface PersonWithImage {
  roleLabel: string;
  name: string;
  count: number;
  rank: number;
  profileUrl: string | null;
}

const SWIPE_CSS = `
.people-swipe {
  display: flex;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  gap: 0.75rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-inline: 14%;
  touch-action: pan-x pan-y;
}
.people-swipe::-webkit-scrollbar { display: none; }
.people-swipe > * {
  flex: 0 0 72%;
  scroll-snap-align: center;
}
@media (min-width: 640px) {
  .people-swipe { display: none; }
}
`;

const buildProfileUrl = (profilePath: string | null): string | null => {
  if (!profilePath) return null;
  return `https://image.tmdb.org/t/p/w500${profilePath}`;
};

export default function CinemaPeoplePage() {
  const [stats, setStats] = useState<CinemaStats | null>(null);
  const [peopleWithImages, setPeopleWithImages] = useState<PersonWithImage[] | null>(null);
  const [loading, setLoading] = useState(true);
  useChapterReady("people", !loading);

  useEffect(() => {
    const load = async () => {
      try {
        if (typeof window === "undefined") return;

        const stored = window.localStorage.getItem("diaryData") ?? window.localStorage.getItem("watchedData");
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

        const movies2026: WatchedMovie[] = [];

        for (const entry of raw) {
          const date = parseLetterboxdDate(entry["Date"] ?? entry["Watched Date"] ?? entry["Diary Date"]);
          if (!date || date.getFullYear() !== 2026) continue;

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

          movies2026.push({
            title,
            year,
          });
        }

        if (movies2026.length === 0) {
          setStats(null);
          setPeopleWithImages(null);
          return;
        }

        const computed = await calculateMostWatchedPeople(movies2026);
        setStats(computed);

        const roles: Array<{ roleLabel: string; people: CinemaStats["actors"] }> = [
          { roleLabel: "Actor", people: computed.actors },
          { roleLabel: "Actress", people: computed.actresses },
          { roleLabel: "Director", people: computed.directors },
        ];

        const listed = roles.flatMap(({ roleLabel, people }) =>
          people.map((person, index) => ({ roleLabel, person, rank: index + 1 }))
        );

        const withImages = await Promise.all(
          listed.map(async ({ roleLabel, person, rank }) => {
            const personSearch = await searchPerson(person.name);
            return {
              roleLabel,
              name: person.name,
              count: person.count,
              rank,
              profileUrl: buildProfileUrl(personSearch?.profilePath ?? null),
            };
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
    (stats.actors.length > 0 || stats.actresses.length > 0 || stats.directors.length > 0);

  const groups = ["Actor", "Actress", "Director"]
    .map((roleLabel) => ({
      roleLabel,
      people: (peopleWithImages ?? []).filter((person) => person.roleLabel === roleLabel),
    }))
    .filter((group) => group.people.length > 0);

  return (
    <main className="relative flex min-h-screen w-full min-w-0 items-center justify-center overflow-hidden bg-[#020617] px-4 py-8 text-white sm:px-6 sm:py-0">
      <style>{SWIPE_CSS}</style>
      {/* Navigation arrows (desktop/tablet) */}
      <div className="hidden sm:flex absolute inset-y-0 left-0 items-center pl-4 sm:pl-6">
        <Link
          href="/top-rated-2026"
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

      <div className="w-full min-w-0 max-w-4xl text-center space-y-8 sm:space-y-10 pb-24 sm:pb-0">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.18em] uppercase">
            Your Most Watched People
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300">
            The faces behind your 2026 watchlist, based on your Letterboxd diary.
          </p>
        </div>

        {!hasAnyStats && !loading && (
          <p className="text-gray-500 text-sm sm:text-base">
            We couldn&apos;t find any people data from your 2026 films.
          </p>
        )}

        {loading && <LetterboxLoader label="Crunching your cinematic entourage..." />}

        {groups.length > 0 && (
          <div className="space-y-6 sm:space-y-10">
            {groups.map((group) => (
              <section key={group.roleLabel}>
                <h2 className="mb-3 text-xs uppercase tracking-[0.28em] sm:mb-4 sm:text-sm">
                  {group.roleLabel}
                </h2>

                <div className="people-swipe sm:hidden">
                  {group.people.map((person) => (
                    <div
                      key={`${person.roleLabel}-${person.rank}-mobile`}
                      className="flex flex-col items-center overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 px-3 py-4 shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                    >
                      <p className="mb-2 text-[0.6rem] uppercase tracking-[0.18em] text-gray-400">
                        {person.rank}
                      </p>
                      <div className="mb-2 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-neutral-800">
                        {person.profileUrl ? (
                          <img src={person.profileUrl} alt={person.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-base font-semibold text-gray-300">
                            {person.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <h3 className="mb-1 text-sm font-semibold">{person.name}</h3>
                      <p className="text-[0.65rem] text-gray-400">
                        From <span className="font-semibold">{person.count}</span> of your 2026 films
                      </p>
                    </div>
                  ))}
                </div>
                {group.people.length > 1 && (
                  <p className="mt-3 text-[0.65rem] uppercase tracking-[0.22em] text-gray-300 sm:hidden">
                    Swipe to see the rest
                  </p>
                )}

                <div className="hidden sm:grid sm:grid-cols-4 sm:gap-6">
                  {group.people.map((person) => (
                    <div
                      key={`${person.roleLabel}-${person.rank}`}
                      className="relative flex flex-col items-center overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 px-7 py-8 shadow-[0_18px_45px_rgba(0,0,0,0.7)]"
                    >
                      <p className="mb-4 text-xs uppercase tracking-[0.22em] text-gray-400">{person.rank}</p>
                      <div className="mb-4 flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-neutral-800">
                        {person.profileUrl ? (
                          <img src={person.profileUrl} alt={person.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-2xl font-semibold text-gray-300">
                            {person.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <h3 className="mb-1 text-xl font-semibold">{person.name}</h3>
                      <p className="text-sm text-gray-400">
                        From <span className="font-semibold">{person.count}</span> of your 2026 films
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Mobile prev/next buttons at bottom */}
      <div className="sm:hidden absolute bottom-6 inset-x-0 px-4 flex items-center justify-between gap-3">
        <Link
          href="/top-rated-2026"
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

