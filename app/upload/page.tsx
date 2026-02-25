"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import JSZip from "jszip";
import Papa from "papaparse";

export default function UploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".zip")) {
      setError("Please upload a valid .zip file.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const zip = await JSZip.loadAsync(file);

      // Diary data (preferred source for watched + rated films)
      const diaryFile = zip.file("diary.csv");
      if (diaryFile) {
        const diaryText = await diaryFile.async("text");
        const diaryParsed = Papa.parse(diaryText, { header: true, skipEmptyLines: true });
        const diaryData = diaryParsed.data as any[];
        localStorage.setItem("diaryData", JSON.stringify(diaryData));
      }

      // Watched data (kept for existing pages that rely on it)
      const watchedFile = zip.file("watched.csv");
      if (watchedFile) {
        const watchedText = await watchedFile.async("text");
        const watchedParsed = Papa.parse(watchedText, { header: true, skipEmptyLines: true });
        const watchedData = watchedParsed.data as any[];
        localStorage.setItem("watchedData", JSON.stringify(watchedData));
      }

      // Ratings data
      const ratingsFile = zip.file("ratings.csv");
      if (ratingsFile) {
        const ratingsText = await ratingsFile.async("text");
        const ratingsParsed = Papa.parse(ratingsText, { header: true, skipEmptyLines: true });
        const ratingsData = ratingsParsed.data as any[];
        localStorage.setItem("ratingsData", JSON.stringify(ratingsData));
      }

      // Profile data for username
      const profileFile = zip.file("profile.csv");
      if (profileFile) {
        const profileText = await profileFile.async("text");
        const profileParsed = Papa.parse(profileText, { header: true, skipEmptyLines: true });
        const profileRows = profileParsed.data as any[];
        const usernameRaw =
          (profileRows[0]?.["Username"] as string | undefined) ||
          (profileRows[0]?.["Given Name"] as string | undefined);
        const username = usernameRaw?.trim();

        if (username) {
          localStorage.setItem("userUsername", username);
        }
      }

      // Go to credits page first
      router.push("/wrapped");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4 sm:px-6 py-8 sm:py-0">
      <div className="max-w-xl w-full text-center space-y-6 sm:space-y-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">Upload Your Letterboxd Data</h1>
        <p className="text-gray-400 text-sm sm:text-base">
          Download your data from Letterboxd and upload the ZIP file below.
        </p>

        <div className="w-16 sm:w-20 h-[2px] bg-white mx-auto opacity-40" />

        <div className="border border-gray-700 rounded-lg p-6 sm:p-8 bg-neutral-900 hover:border-white transition">
          <label className="block cursor-pointer">
            <span className="block mb-4 text-gray-300 text-sm sm:text-base">
              Select your Letterboxd ZIP file
            </span>

            <input
              type="file"
              accept=".zip"
              onChange={handleUpload}
              className="hidden"
            />

            <div className="bg-white text-black px-6 py-3 rounded-md font-semibold hover:bg-gray-200 transition inline-block text-sm sm:text-base">
              Choose File
            </div>
          </label>
        </div>

        {loading && <p className="text-gray-400 animate-pulse">Processing your cinematic data...</p>}
        {error && <p className="text-red-500">{error}</p>}
      </div>
    </main>
  );
}
