"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import JSZip from "jszip";
import Papa from "papaparse";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import StoryChapters from "@/components/StoryChapters";
import { LANDING_LOOK_CSS } from "@/components/wrappedDesign";
import { resetChapterReady } from "@/lib/chapterReady";

function Scribble({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 18" className={className} aria-hidden fill="none">
      <path
        d="M2 11 C 18 4, 28 16, 46 9 S 78 2, 96 11 S 130 18, 152 8 S 170 6, 178 10"
        stroke="#161616"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const [showInstructions, setShowInstructions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [showScrollCue, setShowScrollCue] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.clear();
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.35) setShowScrollCue(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ready]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".zip")) {
      setError("Please upload a valid .zip file.");
      return;
    }

    setError(null);
    setLoading(true);
    setReady(false);
    setShowScrollCue(false);
    resetChapterReady();

    try {
      const zip = await JSZip.loadAsync(file);

      const diaryFile = zip.file("diary.csv");
      if (diaryFile) {
        const diaryText = await diaryFile.async("text");
        const diaryParsed = Papa.parse(diaryText, { header: true, skipEmptyLines: true });
        localStorage.setItem("diaryData", JSON.stringify(diaryParsed.data));
      }

      const watchedFile = zip.file("watched.csv");
      if (watchedFile) {
        const watchedText = await watchedFile.async("text");
        const watchedParsed = Papa.parse(watchedText, { header: true, skipEmptyLines: true });
        localStorage.setItem("watchedData", JSON.stringify(watchedParsed.data));
      }

      const ratingsFile = zip.file("ratings.csv");
      if (ratingsFile) {
        const ratingsText = await ratingsFile.async("text");
        const ratingsParsed = Papa.parse(ratingsText, { header: true, skipEmptyLines: true });
        localStorage.setItem("ratingsData", JSON.stringify(ratingsParsed.data));
      }

      const profileFile = zip.file("profile.csv");
      if (profileFile) {
        const profileText = await profileFile.async("text");
        const profileParsed = Papa.parse(profileText, { header: true, skipEmptyLines: true });
        const profileRows = profileParsed.data as { Username?: string; "Given Name"?: string }[];
        const username = (profileRows[0]?.Username || profileRows[0]?.["Given Name"])?.trim();
        if (username) localStorage.setItem("userUsername", username);
      }

      setReady(true);
      setShowScrollCue(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not read that file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="landing-look relative min-h-screen text-[#161616]">
      <style>{LANDING_LOOK_CSS}</style>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center px-7 py-5 sm:px-8 sm:py-12">
        <div className="relative w-full rotate-[-0.4deg]">
          <svg
            className="absolute -inset-x-1 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+0.5rem)] sm:-inset-x-3 sm:-inset-y-4 sm:h-[calc(100%+2rem)] sm:w-[calc(100%+1.5rem)]"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              vectorEffect="non-scaling-stroke"
              d="M46 34 C 190 14, 340 42, 510 24 C 690 8, 830 38, 958 30 C 984 46, 990 96, 976 190 C 994 360, 962 540, 984 720 C 996 860, 958 948, 890 970 C 690 996, 470 958, 250 980 C 110 992, 36 956, 24 860 C 4 680, 40 470, 16 280 C 4 140, 18 62, 46 34 Z"
              fill="#f4ecdc"
              stroke="#161616"
              strokeWidth="5"
            />
          </svg>

          <div className="paper-grain relative px-3.5 py-4 sm:px-10 sm:py-10 md:px-14 md:py-12">
            <div className="mb-3 flex items-end justify-end border-b-2 border-dashed border-[#161616]/70 pb-2 sm:mb-8 sm:pb-3">
              <p className="marker text-base leading-none sm:text-2xl">2026</p>
            </div>

            <div className="relative">
              <h1 className="font-[family-name:var(--font-doodle)] leading-[0.85] text-center text-[2.35rem] text-[#161616] sm:text-left sm:text-7xl md:text-8xl">
                YOUR
                <br />
                WRAPPED
              </h1>
              <div className="mt-1 flex flex-wrap items-end justify-center gap-2 sm:mt-3 sm:justify-between sm:gap-3">
                <p className="font-[family-name:var(--font-doodle)] leading-[0.85] text-[1.85rem] text-[#161616] sm:text-6xl md:text-7xl">
                  IN FILM
                </p>
                <div className="mb-0.5 flex max-w-[11rem] items-end gap-2 text-right sm:mb-1 sm:max-w-xs sm:gap-3">
                  <div className="hatch mb-1 hidden h-[4.5rem] w-[4.5rem] shrink-0 rotate-6 items-center justify-center rounded-full border-[3px] border-[#161616] sm:flex">
                    <span className="marker text-center text-xs leading-tight">
                      admit
                      <br />
                      one
                    </span>
                  </div>
                  <div>
                  <Scribble className="ml-auto mb-1 h-3 w-24 sm:h-4 sm:w-36" />
                  <p className="marker text-xs leading-tight sm:text-lg">
                    ratings, habits,
                    <br />
                    and bad taste included
                  </p>
                  </div>
                </div>
              </div>
            </div>

            <p className="mx-auto mt-3 max-w-xl text-center font-mono text-[0.68rem] leading-relaxed sm:mt-6 sm:mx-0 sm:text-left sm:text-sm">
              A cinematic breakdown of your 2026 Letterboxd journey. Your habits, your ratings and your taste.
            </p>

            <div className="mt-4 flex flex-col items-stretch justify-center gap-2 sm:mt-8 sm:flex-row sm:items-center sm:justify-start sm:gap-4">
              <label
                className={`inline-flex cursor-pointer items-center justify-center border-[3px] border-[#161616] bg-[#161616] px-4 py-2 text-center font-mono text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#f4ecdc] shadow-[3px_3px_0_#ff5a1f] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#ff5a1f] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.16em] sm:shadow-[4px_4px_0_#ff5a1f] ${
                  loading ? "pointer-events-none opacity-70" : ""
                }`}
              >
                <input
                  type="file"
                  accept=".zip,application/zip"
                  className="hidden"
                  onChange={handleUpload}
                  disabled={loading}
                />
                {loading ? "Making your wrapped..." : "Upload your data"}
              </label>
              <button
                type="button"
                onClick={() => setShowInstructions((prev) => !prev)}
                className="inline-flex items-center justify-center border-[3px] border-[#161616] bg-transparent px-4 py-2 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.12em] shadow-[3px_3px_0_#161616] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_#161616] sm:px-6 sm:py-3 sm:text-xs sm:tracking-[0.16em] sm:shadow-[4px_4px_0_#161616]"
              >
                {showInstructions ? "Hide instructions" : "How to get your data"}
              </button>
            </div>

            {loading && <LetterboxLoader className="mt-6" />}

            {error && (
              <p className="mt-4 text-center font-mono text-xs text-[#ff5a1f] sm:text-left">{error}</p>
            )}

            {showInstructions && (
              <div className="mt-8 border-[3px] border-[#161616] bg-[#f7f1e4] p-4 shadow-[5px_5px_0_#161616] sm:p-6">
                <h2 className="marker text-2xl">How to export your Letterboxd data</h2>
                <div className="mt-4 space-y-3 font-mono text-xs leading-relaxed sm:text-sm">
                  <p className="font-semibold">Open Letterboxd in your mobile or desktop browser.</p>
                  <p>
                    <span className="font-semibold">On mobile:</span> Settings &gt; Advanced Settings &gt; Export your data. Open the export link in a browser so the file actually downloads.
                  </p>
                  <p>
                    <span className="font-semibold">On desktop:</span> Settings &gt; Data &gt; Export data, then download your export.
                  </p>
                  <p>Once you have the file, upload it with the button above.</p>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    { src: "/1.jpg", alt: "Letterboxd export step 1", tilt: "-rotate-1" },
                    { src: "/2.jpg", alt: "Letterboxd export step 2", tilt: "rotate-1" },
                    { src: "/3.jpg", alt: "Letterboxd export step 3", tilt: "-rotate-2" },
                  ].map((shot) => (
                    <div
                      key={shot.src}
                      className={`relative aspect-[3/5] w-full overflow-hidden border-[3px] border-[#161616] bg-[#efe6d4] shadow-[4px_4px_0_#161616] ${shot.tilt}`}
                    >
                      <Image
                        src={shot.src}
                        alt={shot.alt}
                        fill
                        className="object-cover object-top"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="marker mt-4 text-center text-xs text-[#161616]/80 sm:mt-8 sm:text-left sm:text-sm">
              a personal retrospective. no tracking. no storage.
            </p>
          </div>
        </div>
      </div>

      {ready && <StoryChapters />}

      {ready && showScrollCue && (
        <p className="pointer-events-none fixed bottom-5 left-1/2 z-50 w-[min(86vw,19.5rem)] -translate-x-1/2 animate-bounce text-center sm:bottom-6 sm:w-[min(92vw,22rem)]">
          <span className="inline-flex w-full flex-col items-center gap-0.5 rounded-full border-2 border-[#ff5a1f] bg-[#161616] px-4 py-2 font-mono text-xs font-semibold uppercase leading-tight tracking-[0.1em] text-[#ff5a1f] shadow-[3px_3px_0_#ff5a1f] sm:gap-1 sm:border-[3px] sm:px-5 sm:py-3 sm:text-sm sm:tracking-[0.12em] sm:shadow-[4px_4px_0_#ff5a1f]">
            Your wrapped is ready
            <span className="text-sm tracking-[0.12em] sm:text-base sm:tracking-[0.16em]">Scroll down ↓</span>
          </span>
        </p>
      )}
    </main>
  );
}
