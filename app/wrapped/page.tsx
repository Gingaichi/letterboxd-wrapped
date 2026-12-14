"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { filmsWatchedInYear, type CreditsLook } from "@/lib/directorLooks";
import { useChapterReady } from "@/lib/chapterReady";
import { resolveCreditsLook } from "@/lib/resolveCreditsLook";

const titleSize =
  "text-[clamp(1.75rem,8vw,2.4rem)] leading-[0.92] sm:text-[clamp(3.4rem,13vw,8rem)] sm:leading-[0.88]";

export default function WrappedCreditsPage() {
  const [username, setUsername] = useState<string | null>(null);
  const [look, setLook] = useState<CreditsLook | null>(null);
  const [pending, setPending] = useState(true);
  useChapterReady("credits", !pending);
  const blockRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const bylineRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedUsername = window.localStorage.getItem("userUsername");
    setUsername(storedUsername || null);

    let cancelled = false;
    const loadLook = async () => {
      const stored = window.localStorage.getItem("diaryData");
      if (!stored) {
        if (!cancelled) setPending(false);
        return;
      }
      try {
        const rows = JSON.parse(stored) as Record<string, string>[];
        const films = filmsWatchedInYear(rows, 2026);
        const next = await resolveCreditsLook(films);
        if (!cancelled) setLook(next);
      } catch {
        if (!cancelled) setLook(null);
      } finally {
        if (!cancelled) setPending(false);
      }
    };
    loadLook();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (pending || !blockRef.current || !titleRef.current || !bylineRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        titleRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }
      ).fromTo(
        bylineRef.current,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.95, ease: "power3.out" },
        "-=0.25"
      );
    }, blockRef);

    return () => {
      ctx.revert();
    };
  }, [pending]);

  const nameToShow = username && username.trim().length > 0 ? username : "You";

  if (pending) {
    return (
      <main className="relative flex min-h-[100dvh] items-center justify-center">
        <LetterboxLoader />
      </main>
    );
  }

  return (
    <main
      data-credits={look ?? undefined}
      className="relative flex min-h-[100dvh] items-center justify-center bg-black px-6 py-16 text-white"
      style={{ fontFamily: '"Times New Roman", Times, serif' }}
    >
      <div
        ref={blockRef}
        className={`flex max-w-4xl flex-col items-center text-center ${look === "fincher" ? "" : "uppercase"}`}
      >
        <h2 ref={titleRef} className={look === "fincher" ? "text-lg leading-snug sm:text-2xl" : titleSize}>
          {look === "fincher" ? "a film by" : "Written & directed by"}
        </h2>
        <p ref={bylineRef} className={`mt-4 max-w-[12ch] sm:mt-6 ${titleSize}`}>
          {nameToShow}
        </p>
      </div>
    </main>
  );
}
