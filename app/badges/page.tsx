"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CinephileMedal from "@/components/CinephileMedal";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { pickCinephileBadge, type Badge } from "@/lib/badges";
import { buildCinephileStats, type FilmProfile } from "@/lib/cinephileStats";
import { filmKey, filmsWatchedInYear } from "@/lib/directorLooks";
import { useChapterReady } from "@/lib/chapterReady";
import { countDirectedFilms, getMovieDossier, searchMovie, searchPerson } from "@/lib/tmdb";

const MEDAL_CSS = `
.cine-stage { perspective: 800px; display: inline-flex; }
.cine-medal {
  width: 92px;
  height: 92px;
  display: grid;
  place-items: center;
  position: relative;
  transform: rotateX(14deg) rotateY(-18deg);
  box-shadow: inset 0 2px 0 rgba(255,255,255,0.72), inset 0 -12px 16px rgba(0,0,0,0.28);
  filter: drop-shadow(7px 10px 0 var(--medal-edge)) drop-shadow(0 14px 10px rgba(0,0,0,0.35));
}
.cine-medal svg { width: 46%; height: 46%; }
.is-featured .cine-medal {
  width: 128px;
  height: 128px;
  animation: medal-tilt 3.8s ease-in-out infinite;
}
.shape-disc, .shape-seal { border-radius: 50%; }
.shape-ticket { border-radius: 18px; }
.shape-shield { clip-path: polygon(50% 0, 100% 16%, 100% 62%, 50% 100%, 0 62%, 0 16%); }
.shape-hex { clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%); }
.shape-gem { clip-path: polygon(50% 0, 100% 38%, 80% 100%, 20% 100%, 0 38%); }
.shape-seal { box-shadow: inset 0 0 0 7px rgba(255,255,255,0.28), inset 0 2px 0 rgba(255,255,255,0.72), inset 0 -12px 16px rgba(0,0,0,0.28); }
.story-scroll .cine-medal, .story-scroll .cine-medal * { color: var(--medal-ink, #1a1208) !important; }
@keyframes medal-tilt {
  0%, 100% { transform: rotateX(12deg) rotateY(-20deg); }
  50% { transform: rotateX(18deg) rotateY(16deg); }
}
@media (prefers-reduced-motion: reduce) {
  .is-featured .cine-medal { animation: none; }
}
`;

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await fn(items[index]);
      }
    })
  );
  return results;
}

const normName = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function BadgesPage() {
  const [badges, setBadges] = useState<Badge[] | null>(null);
  useChapterReady("badges", badges !== null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const storedDiary = window.localStorage.getItem("diaryData");
        const storedWatched = !storedDiary ? window.localStorage.getItem("watchedData") : null;
        const raw = storedDiary ?? storedWatched;
        if (!raw) {
          if (!cancelled) setBadges([]);
          return;
        }
        const rows = JSON.parse(raw) as Record<string, string>[];
        const entries = filmsWatchedInYear(rows, 2026).map(
          (film) => [filmKey(film.title, film.year), film] as const
        );
        const dossiers = await mapPool(entries, 4, async ([key, film]) => {
          const movieId = await searchMovie(film.title, film.year);
          const dossier = movieId ? await getMovieDossier(movieId) : null;
          return [key, dossier] as const;
        });
        const profiles = new Map<string, FilmProfile | null>(dossiers);

        const counts = new Map<string, number>();
        for (const profile of profiles.values()) {
          if (!profile) continue;
          for (const name of new Set(profile.directors)) {
            counts.set(name, (counts.get(name) ?? 0) + 1);
          }
        }
        let completionist = false;
        const candidates = [...counts.entries()].filter(([, count]) => count >= 7).slice(0, 3);
        for (const [name, watched] of candidates) {
          const person = await searchPerson(name);
          if (!person || normName(person.name) !== normName(name)) continue;
          const filmography = await countDirectedFilms(person.id);
          if (filmography >= 8 && watched / filmography >= 0.8) {
            completionist = true;
            break;
          }
        }

        const stats = buildCinephileStats(rows, profiles, completionist);
        const badge = pickCinephileBadge(stats);
        if (!cancelled) setBadges(badge ? [badge] : []);
      } catch {
        if (!cancelled) setBadges([]);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const badge = badges?.[0];

  return (
    <main className="relative flex min-h-[100dvh] items-center justify-center px-6 py-16">
      <style>{MEDAL_CSS}</style>
      <div className="absolute inset-y-0 left-0 hidden items-center pl-4 sm:flex sm:pl-6">
        <Link href="/continents" className="inline-flex h-11 w-11 items-center justify-center rounded-full border">
          <span>&larr;</span>
        </Link>
      </div>
      <div className="absolute inset-y-0 right-0 hidden items-center pr-4 sm:flex sm:pr-6">
        <Link href="/age" className="inline-flex h-11 w-11 items-center justify-center rounded-full border">
          <span>&rarr;</span>
        </Link>
      </div>

      <div className="flex w-full max-w-3xl flex-col items-center text-center">
        <p className="text-xs uppercase tracking-[0.35em]">2026</p>
        <h1 className="mt-3 text-3xl leading-tight sm:text-5xl">Your cinephile badge</h1>

        {badges == null && <LetterboxLoader label="Pressing the medal" />}

        {badges != null && badges.length === 0 && (
          <p className="mt-10 max-w-md text-lg">No badge stuck this year. Your habits refused to be filed.</p>
        )}

        {badge && (
          <>
            <div className="mt-8">
              <CinephileMedal id={badge.id} featured />
            </div>
            <h2 className="mt-5 text-2xl sm:text-4xl">{badge.name}</h2>
            <p className="mt-3 max-w-md text-base leading-snug sm:text-lg">{badge.description}</p>
          </>
        )}
      </div>
    </main>
  );
}
