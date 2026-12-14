import { getDirectedFilms, searchPerson } from "@/lib/tmdb";
import {
  CREDIT_DIRECTORS,
  filmKey,
  pickCreditsLook,
  type CreditsLook,
} from "@/lib/directorLooks";

export async function resolveCreditsLook(
  films: { title: string; year: number }[]
): Promise<CreditsLook | null> {
  if (films.length === 0) return null;

  const watched = new Set(films.map((film) => filmKey(film.title, film.year)));
  const directed: Record<CreditsLook, Set<string>> = {
    tarantino: new Set<string>(),
    nolan: new Set<string>(),
    gerwig: new Set<string>(),
    fincher: new Set<string>(),
  };

  await Promise.all(
    CREDIT_DIRECTORS.map(async (director) => {
      const person = await searchPerson(director.name);
      if (!person || person.name.toLowerCase() !== director.name.toLowerCase()) return;
      const credits = await getDirectedFilms(person.id);
      for (const credit of credits) {
        directed[director.look].add(filmKey(credit.title, credit.year));
      }
    })
  );

  return pickCreditsLook(watched, directed);
}
