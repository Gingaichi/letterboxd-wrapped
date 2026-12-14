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
      { x: -48, rotation: -3, opacity: 0 },
      { x: 0, rotation: -1.1, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.7 }
    );
  }, []);

  return (
    <div ref={cardRef} className="retro-ticket relative mx-auto w-[84%] max-w-xl px-3.5 py-3.5 text-left sm:w-full sm:px-7 sm:py-6">
      <span aria-hidden className="retro-spark left-3 top-2" style={{ animationDelay: "0.15s" }} />
      <span aria-hidden className="retro-spark right-14 top-3" style={{ animationDelay: "1.05s", animationDuration: "3.1s" }} />
      <span aria-hidden className="retro-spark bottom-2 right-2" style={{ animationDelay: "1.7s", animationDuration: "2.2s" }} />
      <div className="flex items-stretch gap-3 sm:gap-4">
        <div className="min-w-0 flex-1 border-r border-dashed pr-3 sm:pr-5">
          <p className="text-[0.58rem] uppercase tracking-[0.16em] sm:text-[0.68rem] sm:tracking-[0.28em]">
            Films watched in 2026
          </p>
          <p className="mt-1.5 text-5xl font-bold leading-none tracking-tight sm:mt-2 sm:text-7xl">{totalFilms}</p>
          <p className="mt-2 text-xs sm:mt-3 sm:text-sm">{totalFilms === 1 ? "film" : "films"} watched this year</p>
          <p className="retro-ink mt-2 text-[0.58rem] uppercase tracking-[0.18em] sm:mt-3 sm:text-[0.68rem] sm:tracking-[0.24em]">
            No. 2026
          </p>
        </div>
        <div className="flex w-12 shrink-0 flex-col items-center justify-between py-0.5 text-center sm:w-20 sm:py-1">
          <p className="text-[0.55rem] uppercase leading-tight tracking-[0.12em] sm:text-[0.62rem] sm:tracking-[0.18em]">
            Admit one
          </p>
          <p className="text-[0.55rem] uppercase leading-tight tracking-[0.1em] sm:text-[0.62rem] sm:tracking-[0.16em]">
            Season 2026
          </p>
          <p className="hidden text-[0.58rem] uppercase leading-tight tracking-[0.14em] sm:block">Not transferable</p>
        </div>
      </div>
    </div>
  );
}
