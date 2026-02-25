"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";

export default function WrappedCreditsPage() {
  const [username, setUsername] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const bylineRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedUsername = window.localStorage.getItem("userUsername");
    setUsername(storedUsername || null);
  }, []);

  useEffect(() => {
    if (!containerRef.current || !titleRef.current || !bylineRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        containerRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }
      )
        .fromTo(
          titleRef.current,
          { letterSpacing: "0.6em", opacity: 0 },
          {
            letterSpacing: "0.3em",
            opacity: 1,
            duration: 1.1,
            ease: "power2.out",
          },
          "-=0.4"
        )
        .fromTo(
          bylineRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
          "-=0.3"
        );
    });

    return () => {
      ctx.revert();
    };
  }, []);

  const nameToShow = username && username.trim().length > 0 ? username : "You";

  return (
    <main className="relative min-h-screen bg-black text-white flex items-center justify-center overflow-hidden px-6">
      {/* Retro screen frame */}
      <div
        ref={containerRef}
        className="relative z-10 max-w-6xl w-full"
      >
        <div className="relative mx-auto w-full max-w-5xl aspect-[16/9] rounded-[28px] border border-white/35 bg-gradient-to-b from-neutral-900 via-black to-neutral-900 shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden">
          {/* Scanline overlay */}
          <div className="pointer-events-none absolute inset-0 opacity-35 mix-blend-soft-light bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_1px,transparent_3px)]" />

          {/* Inner glow border */}
          <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-white/15" />

          <div className="relative z-10 h-full w-full flex items-center justify-center px-6 sm:px-10">
            <div className="text-center space-y-4 md:space-y-6">
              <h2
                ref={titleRef}
                className="uppercase tracking-[0.4em] text-[0.65rem] sm:text-xs text-gray-300"
              >
                WRITTEN &amp; DIRECTED BY
              </h2>
              <p
                ref={bylineRef}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold"
              >
                {nameToShow}
              </p>
            </div>

            {/* Arrow to results on right edge of screen */}
            <div className="absolute right-6 sm:right-8 top-1/2 -translate-y-1/2">
              <Link
                href="/results"
                className="group inline-flex items-center justify-center"
              >
                <span className="relative inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-white/60 bg-white/5 group-hover:bg-white group-hover:text-black transition">
                  <span className="translate-x-0.5 group-hover:translate-x-1.5 transition-transform text-lg">
                    &rarr;
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

