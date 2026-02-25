import JSZip from "jszip";
import Papa from "papaparse";

export interface LetterboxdData {
  diary?: any[];
  ratings?: any[];
  reviews?: any[];
  watched?: any[];
  watchlist?: any[];
  profile?: any[];
}

export async function parseLetterboxdZip(file: File): Promise<LetterboxdData> {
  const zip = await JSZip.loadAsync(file);

  const result: LetterboxdData = {};

  const fileNames = ["diary.csv", "ratings.csv", "reviews.csv", "watched.csv", "watchlist.csv", "profile.csv"];

  for (const name of fileNames) {
    const zipFile = zip.file(name);
    if (zipFile) {
      const text = await zipFile.async("text");
      const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
      const key = name.replace(".csv", "") as keyof LetterboxdData;
      result[key] = parsed.data;
    }
  }

  return result;
}
