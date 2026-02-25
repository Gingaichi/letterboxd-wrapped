import type { WatchedMovie } from "@/lib/cinemaStats";

export interface MostRewatchedMovie {
  title: string;
  year: number;
  count: number;
}

export function calculateMostRewatchedMovies(
  watchedMovies: WatchedMovie[]
): MostRewatchedMovie[] {
  if (!watchedMovies || watchedMovies.length === 0) return [];

  const counts = new Map<string, { title: string; year: number; count: number }>();

  for (const movie of watchedMovies) {
    const key = `${movie.title.trim().toLowerCase()}__${movie.year}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, {
        title: movie.title,
        year: movie.year,
        count: 1,
      });
    }
  }

  let maxCount = 0;
  for (const { count } of counts.values()) {
    if (count > maxCount) maxCount = count;
  }

  // Only treat as "rewatched" if seen at least twice
  if (maxCount < 2) return [];

  const top: MostRewatchedMovie[] = [];
  for (const entry of counts.values()) {
    if (entry.count === maxCount) {
      top.push({
        title: entry.title,
        year: entry.year,
        count: entry.count,
      });
    }
  }

  return top;
}

