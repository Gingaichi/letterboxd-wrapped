 "use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.clear();
    }
  }, []);

  return (
    <main className="relative min-h-screen flex items-center justify-center bg-black bg-[url('/home.jpg')] bg-cover bg-center text-white overflow-hidden">
      
      {/* Film grain overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[size:4px_4px]" />

      {/* Subtle spotlight glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-neutral-900 to-black opacity-80" />

      <div className="relative z-10 text-center px-6 max-w-4xl space-y-10">
        
        {/* Small cinematic intro line */}
        <p className="uppercase tracking-[0.4em] text-xs text-gray-500">
          2025 Wrapped
        </p>

        {/* Main Title */}
        <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight">
          Your Year <br />
          <span className="italic">In Film</span>
        </h1>

        {/* Tagline */}
        <p className="text-gray-400 text-lg md:text-xl max-w-xl mx-auto">
          A cinematic breakdown of your 2025 Letterboxd journey.
          Your habits, your ratings and your taste.
        </p>

        {/* Divider */}
        <div className="w-32 h-px bg-gray-700 mx-auto" />

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <Link
            href="/upload"
            className="inline-block border border-white px-10 py-4 uppercase tracking-widest text-sm font-semibold hover:bg-white hover:text-black transition duration-300"
          >
            Upload Your Letterboxd Data
          </Link>

          <button
            type="button"
            onClick={() => setShowInstructions((prev) => !prev)}
            className="inline-block border border-white/60 px-8 py-3 uppercase tracking-widest text-xs font-semibold rounded-full bg-white/5 hover:bg-white hover:text-black transition duration-300"
          >
            {showInstructions ? "Hide Instructions" : "How to Get Your Data"}
          </button>
        </div>

        {/* Instructions panel */}
        {showInstructions && (
          <div className="mt-6 mx-auto max-w-3xl text-left bg-black/70 border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4 backdrop-blur-md">
            <h2 className="text-sm sm:text-base font-semibold uppercase tracking-[0.25em] text-gray-400">
              How to Export Your Letterboxd Data
            </h2>

            <div className="space-y-3 text-sm sm:text-base text-gray-200">
              <p className="font-semibold text-white">Step 1: Open letterboxd in your mobile/desktop browser</p>

              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-semibold text-gray-300">On mobile:</p>
                <p className="text-xs sm:text-sm text-gray-300">
                  Go to <span className="font-semibold">Settings</span> &gt;{" "}
                  <span className="font-semibold">Advanced Settings</span> &gt;{" "}
                  <span className="font-semibold">Export your data</span>. Open the export link in a
                  browser so the file actually downloads.
                </p>
              </div>

              <div className="space-y-1 pt-1">
                <p className="text-xs sm:text-sm font-semibold text-gray-300">On desktop:</p>
                <p className="text-xs sm:text-sm text-gray-300">
                  Go to <span className="font-semibold">Settings</span> &gt;{" "}
                  <span className="font-semibold">Data</span> &gt;{" "}
                  <span className="font-semibold">Export data</span>, then download your export.
                </p>
              </div>

              <p className="text-xs sm:text-sm text-gray-300 pt-1">
                Once you have your export file, come back here and upload it on the next screen.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="relative aspect-[3/5] w-full overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <Image
                  src="/1.jpg"
                  alt="Letterboxd export step 1"
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>
              <div className="relative aspect-[3/5] w-full overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <Image
                  src="/2.jpg"
                  alt="Letterboxd export step 2"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>
              <div className="relative aspect-[3/5] w-full overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <Image
                  src="/3.jpg"
                  alt="Letterboxd export step 3"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer credit */}
        <p className="text-xs text-gray-600 pt-8">
          A personal retrospective. No tracking. No storage.
        </p>

      </div>
    </main>
  );
}
