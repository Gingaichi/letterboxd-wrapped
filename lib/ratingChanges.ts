export type RatingChange = {
  title: string;
  year: number | null;
  fromRating: number;
  toRating: number;
  fromDate: Date | null;
  toDate: Date | null;
};

type DiaryEntry = Record<string, unknown>;

type RatedWatch = {
  title: string;
  year: number | null;
  rating: number;
  date: Date | null;
};

const parseDate = (value: unknown): Date | null => {
  if (typeof value !== "string" || !value.trim()) return null;
  const parsed = new Date(value);
  if (!isNaN(parsed.getTime())) return parsed;

  const parts = value.split("/");
  if (parts.length === 3) {
    const [month, day, year] = parts.map(Number);
    const date = new Date(year, month - 1, day);
    return isNaN(date.getTime()) ? null : date;
  }

  return null;
};

const parseRating = (entry: DiaryEntry): number | null => {
  const raw = entry["Rating"] ?? entry["Rating (out of 5)"];
  if (raw == null || raw === "") {
    const ten = entry["Rating (10-based)"];
    if (ten == null || ten === "") return null;
    const tenNum = typeof ten === "number" ? ten : parseFloat(String(ten));
    return Number.isFinite(tenNum) ? tenNum / 2 : null;
  }

  const rating = typeof raw === "number" ? raw : parseFloat(String(raw));
  return Number.isFinite(rating) ? rating : null;
};

const parseYear = (entry: DiaryEntry): number | null => {
  const raw = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string" && raw.trim()) {
    const year = parseInt(raw, 10);
    return Number.isFinite(year) ? year : null;
  }
  return null;
};

const titleOf = (entry: DiaryEntry): string => {
  const raw = entry["Name"] ?? entry["Film"] ?? entry["Title"] ?? entry["Movie"];
  return typeof raw === "string" ? raw.trim() : "";
};

const filmKey = (entry: DiaryEntry, title: string, year: number | null): string => {
  const uri = entry["Letterboxd URI"];
  if (typeof uri === "string" && uri.trim()) return uri.trim().toLowerCase();
  return `${title.toLowerCase()}|${year ?? ""}`;
};

/**
 * Films whose rating moved between two watches.
 * Every year in the diary counts. The comparison is the latest rated watch
 * against the rated watch just before it.
 */
export function findRatingChanges(rows: DiaryEntry[]): RatingChange[] {
  const groups = new Map<string, RatedWatch[]>();

  for (const entry of rows) {
    const title = titleOf(entry);
    const rating = parseRating(entry);
    if (!title || rating == null) continue;

    const year = parseYear(entry);
    const date = parseDate(entry["Watched Date"] ?? entry["Date"] ?? entry["Diary Date"]);
    const key = filmKey(entry, title, year);
    const watches = groups.get(key) ?? [];
    watches.push({ title, year, rating, date });
    groups.set(key, watches);
  }

  const changes: RatingChange[] = [];

  for (const watches of groups.values()) {
    if (watches.length < 2) continue;

    watches.sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));

    let before: RatedWatch | null = null;
    let after: RatedWatch | null = null;
    for (let index = watches.length - 1; index >= 1; index -= 1) {
      const next = watches[index];
      const previous = watches[index - 1];
      if (Math.abs(previous.rating - next.rating) < 0.01) continue;
      before = previous;
      after = next;
      break;
    }
    if (!before || !after) continue;

    changes.push({
      title: after.title,
      year: after.year ?? before.year,
      fromRating: before.rating,
      toRating: after.rating,
      fromDate: before.date,
      toDate: after.date,
    });
  }

  changes.sort((a, b) => {
    const swing = Math.abs(b.toRating - b.fromRating) - Math.abs(a.toRating - a.fromRating);
    if (Math.abs(swing) > 0.01) return swing;
    return (b.toDate?.getTime() ?? 0) - (a.toDate?.getTime() ?? 0);
  });

  return changes.slice(0, 8);
}

export function formatRating(rating: number): string {
  const rounded = Math.round(rating * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}
