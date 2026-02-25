"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface RoastData {
  label: string;
  roast: string;
  color: string;
}

function getRoastData(totalFilms: number): RoastData {
  if (totalFilms < 10) {
    return {
      label: "Fake Cinephile",
      roast: "Do better, you're slacking. Are you even a cinephile?",
      color: "text-red-500",
    };
  } else if (totalFilms < 20) {
    return {
      label: "Struggling Cinephile",
      roast: "You're getting there, but the grind never stops.",
      color: "text-orange-500",
    };
  } else if (totalFilms < 30) {
    return {
      label: "Casual Watcher",
      roast: "Not bad, but your watchlist is longer than your achievements.",
      color: "text-yellow-500",
    };
  } else if (totalFilms < 50) {
    return {
      label: "Committed Cinephile",
      roast: "Now we're talking. You're building a respectable catalogue.",
      color: "text-lime-500",
    };
  } else if (totalFilms < 75) {
    return {
      label: "Film Enthusiast",
      roast: "Your taste is undeniable. Keep the momentum going.",
      color: "text-green-500",
    };
  } else if (totalFilms < 100) {
    return {
      label: "Certified Cinephile",
      roast: "Almost there. Just a few more to reach elite status.",
      color: "text-teal-500",
    };
  } else if (totalFilms < 150) {
    return {
      label: "Cinephile on Fire",
      roast: "Absolutely legendary. Your film knowledge is unmatched.",
      color: "text-cyan-500",
    };
  } else if (totalFilms < 200) {
    return {
      label: "Touch Grass",
      roast: "Okay, seriously though... have you been outside lately?",
      color: "text-blue-500",
    };
  } else if (totalFilms < 300) {
    return {
      label: "It's Enough, Relax",
      roast: "This is getting out of hand. Maybe take a break?",
      color: "text-indigo-500",
    };
  } else {
    return {
      label: "Delete Letterboxd",
      roast: "Delete Letterboxd and go outside please. We're begging you.",
      color: "text-purple-500",
    };
  }
}

interface RoastCardProps {
  totalFilms: number;
}

export default function RoastCard({ totalFilms }: RoastCardProps) {
  const roastData = getRoastData(totalFilms);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    gsap.fromTo(
      cardRef.current,
      { x: 60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.9 }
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
        <div className="flex-1 pr-4 sm:pr-6 border-r border-dashed border-white/25 space-y-3 sm:space-y-4">
          <p className="uppercase tracking-[0.2em] text-xs sm:text-sm text-white/60">
            Cinephile Level
          </p>
          <h2 className={`text-2xl sm:text-3xl md:text-4xl font-bold ${roastData.color}`}>
            {roastData.label}
          </h2>
          <p className="text-white/80 text-sm sm:text-base md:text-lg italic">
            "{roastData.roast}"
          </p>
        </div>

        {/* Ticket stub with film roast meta */}
        <div className="w-20 sm:w-24 pl-4 flex flex-col justify-between text-[0.6rem] sm:text-xs text-white/70">
          <div>
            <p className="uppercase tracking-[0.18em] text-[0.55rem] sm:text-[0.6rem] mb-1">
              Letterboxd
            </p>
            <p className="uppercase tracking-[0.18em] text-[0.55rem] sm:text-[0.6rem]">
              Roast Ticket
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
