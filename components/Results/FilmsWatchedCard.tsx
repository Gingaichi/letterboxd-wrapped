"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface FilmsWatchedCardProps {
  totalFilms: number;
}

export default function FilmsWatchedCard({ totalFilms }: FilmsWatchedCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    gsap.fromTo(
      cardRef.current,
      { x: -60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.7 }
    );
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative max-w-xl mx-auto"
      style={{ fontFamily: "Helvetica, Arial, sans-serif" }}
    >
      <div className="relative flex items-stretch bg-neutral-900/90 border border-white/25 rounded-3xl px-6 py-5 sm:px-8 sm:py-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Side perforation notches */}
        <div className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#ff8000] border border-white/30" />
        <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#ff8000] border border-white/30" />

        {/* Main ticket body */}
        <div className="flex-1 pr-4 sm:pr-6 border-r border-dashed border-white/25">
          <h2 className="uppercase tracking-[0.2em] text-xs sm:text-sm text-white/60 mb-3 sm:mb-4">
            Films Watched in 2025
          </h2>
          <div className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold text-white leading-none mb-3 sm:mb-4">
            {totalFilms}
          </div>
          <p className="text-white/70 text-xs sm:text-sm">
            {totalFilms === 1 ? "film" : "films"} watched this year
          </p>
        </div>

        {/* Ticket stub with film details */}
        <div className="w-20 sm:w-24 pl-4 flex flex-col justify-between text-[0.6rem] sm:text-xs text-white/70">
          <div>
            <p className="uppercase tracking-[0.18em] text-[0.55rem] sm:text-[0.6rem] mb-1">
              Admit One
            </p>
            <p className="uppercase tracking-[0.18em] text-[0.55rem] sm:text-[0.6rem]">
              2025 Season
            </p>
          </div>

          <div className="mt-4 flex flex-col gap-1">
            <div className="flex justify-between gap-1">
              <div className="h-5 w-4 bg-white/10 rounded-sm" />
              <div className="h-5 w-4 bg-white/10 rounded-sm" />
              <div className="h-5 w-4 bg-white/10 rounded-sm" />
            </div>
            <div className="mt-1 h-8 w-full bg-gradient-to-b from-white/20 via-white/5 to-white/20 rounded-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
