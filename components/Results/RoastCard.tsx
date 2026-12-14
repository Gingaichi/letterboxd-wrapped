"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

function getRoast(totalFilms: number): { label: string; roast: string } {
  if (totalFilms < 10) {
    return {
      label: "Fake Cinephile",
      roast: "Do better, you're slacking. Are you even a cinephile?",
    };
  } else if (totalFilms < 20) {
    return {
      label: "Struggling Cinephile",
      roast: "You're getting there, but the grind never stops.",
    };
  } else if (totalFilms < 30) {
    return {
      label: "Casual Watcher",
      roast: "Not bad, but your watchlist is longer than your achievements.",
    };
  } else if (totalFilms < 50) {
    return {
      label: "Committed Cinephile",
      roast: "Now we're talking. You're building a respectable catalogue.",
    };
  } else if (totalFilms < 75) {
    return {
      label: "Film Enthusiast",
      roast: "Your taste is undeniable. Keep the momentum going.",
    };
  } else if (totalFilms < 100) {
    return {
      label: "Certified Cinephile",
      roast: "Almost there. Just a few more to reach elite status.",
    };
  } else if (totalFilms < 150) {
    return {
      label: "Cinephile on Fire",
      roast: "Absolutely legendary. Your film knowledge is unmatched.",
    };
  } else if (totalFilms < 200) {
    return {
      label: "Touch Grass",
      roast: "Okay, seriously though... have you been outside lately?",
    };
  } else if (totalFilms < 300) {
    return {
      label: "It's Enough, Relax",
      roast: "This is getting out of hand. Maybe take a break?",
    };
  }
  return {
    label: "Delete Letterboxd",
    roast: "Delete Letterboxd and go outside please. We're begging you.",
  };
}

interface RoastCardProps {
  totalFilms: number;
}

export default function RoastCard({ totalFilms }: RoastCardProps) {
  const roast = getRoast(totalFilms);
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    gsap.fromTo(
      cardRef.current,
      { x: 48, rotation: 3, opacity: 0 },
      { x: 0, rotation: 1.1, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.9 }
    );
  }, []);

  return (
    <div ref={cardRef} className="retro-slip relative mx-auto w-[84%] max-w-xl text-left sm:w-full">
      <span aria-hidden className="retro-spark right-4 top-1.5" style={{ animationDelay: "0.4s", animationDuration: "2.4s" }} />
      <span aria-hidden className="retro-spark left-5 top-12" style={{ animationDelay: "1.35s", animationDuration: "3.2s" }} />
      <span aria-hidden className="retro-spark bottom-3 right-8" style={{ animationDelay: "0.9s", animationDuration: "2.8s" }} />
      <div className="retro-banner px-3 py-1.5 text-center text-[0.58rem] uppercase tracking-[0.22em] sm:px-5 sm:py-2 sm:text-[0.68rem] sm:tracking-[0.32em]">
        Screening notes
      </div>
      <div className="px-3.5 py-3.5 sm:px-7 sm:py-6">
        <p className="text-[0.58rem] uppercase tracking-[0.16em] sm:text-[0.68rem] sm:tracking-[0.28em]">Cinephile level</p>
        <h2 className="retro-ink mt-1.5 text-2xl italic leading-tight sm:mt-2 sm:text-4xl">{roast.label}</h2>
        <p className="mt-3 border-t border-dashed pt-3 text-sm italic leading-snug sm:mt-4 sm:pt-4 sm:text-lg">
          “{roast.roast}”
        </p>
        <p className="mt-3 text-[0.55rem] uppercase tracking-[0.16em] sm:mt-4 sm:text-[0.62rem] sm:tracking-[0.22em]">
          Filed · Letterboxd · 2026
        </p>
      </div>
    </div>
  );
}
