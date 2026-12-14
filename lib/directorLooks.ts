export type CreditsLook = "tarantino" | "nolan" | "gerwig" | "fincher";

const DIRECTORS: { look: CreditsLook; name: string; min: number }[] = [
  { look: "tarantino", name: "Quentin Tarantino", min: 3 },
  { look: "nolan", name: "Christopher Nolan", min: 4 },
  { look: "gerwig", name: "Greta Gerwig", min: 2 },
  { look: "fincher", name: "David Fincher", min: 3 },
];

export function filmKey(title: string, year: number): string {
  const norm = title
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return `${norm}|${year}`;
}

const parseLetterboxdDate = (dateStr: string | undefined) => {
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

export function filmsWatchedInYear(
  rows: Record<string, string>[],
  year: number
): { title: string; year: number }[] {
  const seen = new Set<string>();
  const films: { title: string; year: number }[] = [];

  for (const entry of rows) {
    const date = parseLetterboxdDate(entry["Date"] ?? entry["Diary Date"] ?? entry["Watched Date"]);
    if (!date || date.getFullYear() !== year) continue;

    const titleRaw = entry["Name"] ?? entry["Film"] ?? entry["Title"] ?? entry["Movie"];
    const yearRaw = entry["Year"] ?? entry["Film Year"] ?? entry["Release Year"];
    const title = typeof titleRaw === "string" ? titleRaw.trim() : "";
    const releaseYear = typeof yearRaw === "string" ? parseInt(yearRaw, 10) : NaN;
    if (!title || !Number.isFinite(releaseYear)) continue;

    const key = filmKey(title, releaseYear);
    if (seen.has(key)) continue;
    seen.add(key);
    films.push({ title, year: releaseYear });
  }

  return films;
}

export function pickCreditsLook(
  watched: Set<string>,
  directed: Record<CreditsLook, Set<string>>
): CreditsLook | null {
  for (const director of DIRECTORS) {
    let count = 0;
    for (const key of watched) {
      if (directed[director.look].has(key)) count += 1;
    }
    if (count >= director.min) return director.look;
  }
  return null;
}

export const CREDIT_DIRECTORS = DIRECTORS;
