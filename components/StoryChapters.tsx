"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { LetterboxLoader } from "@/components/LetterboxLoader";
import { midnightVars, WRAPPED_LOOK_CSS } from "@/components/wrappedDesign";
import { CHAPTER_READY_EVENT, chapterReadyLooks } from "@/lib/chapterReady";
import { findRatingChanges } from "@/lib/ratingChanges";
import WrappedCreditsPage from "@/app/wrapped/page";
import ResultsPage from "@/app/results/page";
import DirectorsPage from "@/app/directors/page";
import ContinentsPage from "@/app/continents/page";
import BadgesPage from "@/app/badges/page";
import CinemaAgePage from "@/app/age/page";
import ComfortZonePage from "@/app/comfort/page";
import TopRatedPage from "@/app/top-rated/page";
import TopRated2026ReleasesPage from "@/app/top-rated-2026/page";
import CinemaPeoplePage from "@/app/cinema/page";
import RewatchesPage from "@/app/rewatches/page";
import ChangedPage from "@/app/changed/page";
import SummaryTicketPage from "@/app/summary/page";
import WrappedEndPage from "@/app/end/page";

const chapters: { name: string; look: string; node: ReactNode }[] = [
  { name: "Credits", look: "credits", node: <WrappedCreditsPage /> },
  { name: "Films", look: "films", node: <ResultsPage /> },
  { name: "Directors", look: "directors", node: <DirectorsPage /> },
  { name: "Continents", look: "continents", node: <ContinentsPage /> },
  { name: "Badges", look: "badges", node: <BadgesPage /> },
  { name: "Age", look: "age", node: <CinemaAgePage /> },
  { name: "Era", look: "era", node: <ComfortZonePage /> },
  { name: "Ratings", look: "ratings", node: <TopRatedPage /> },
  { name: "2026", look: "releases", node: <TopRated2026ReleasesPage /> },
  { name: "People", look: "people", node: <CinemaPeoplePage /> },
  { name: "Rewatches", look: "rewatches", node: <RewatchesPage /> },
  { name: "Changed", look: "changed", node: <ChangedPage /> },
  { name: "Ticket", look: "ticket", node: <SummaryTicketPage /> },
  { name: "End", look: "end", node: <WrappedEndPage /> },
];

function Beat({
  children,
  look,
  eager,
  index,
  onArrive,
}: {
  children: ReactNode;
  look: string;
  eager?: boolean;
  index: number;
  onArrive: (index: number) => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [live, setLive] = useState(Boolean(eager));
  const [here, setHere] = useState(Boolean(eager));

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.18) setLive(true);
        const fillsView = entry.intersectionRect.height >= window.innerHeight * 0.55;
        if (entry.intersectionRatio >= 0.55 || (look === "end" && fillsView)) {
          setHere(true);
          onArrive(index);
        } else if (entry.intersectionRatio < 0.2 && !fillsView) {
          setHere(false);
        }
      },
      { threshold: [0, 0.05, 0.12, 0.18, 0.3, 0.45, 0.55] }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [index, look, onArrive]);

  return (
    <section ref={ref} data-look={look} className={`story-beat ${here ? "is-here" : ""}`}>
      {live ? (
        <div className="story-beat-body">{children}</div>
      ) : (
        <div className="story-placeholder flex h-[100dvh] items-center justify-center">
          <LetterboxLoader className="" />
        </div>
      )}
    </section>
  );
}

const diaryHasRatingChanges = () => {
  try {
    const stored = window.localStorage.getItem("diaryData");
    if (!stored) return false;
    const rows = JSON.parse(stored) as Record<string, unknown>[];
    return Array.isArray(rows) && findRatingChanges(rows).length > 0;
  } catch {
    return false;
  }
};

export default function StoryChapters() {
  const [chapter, setChapter] = useState(0);
  const [arrived, setArrived] = useState(false);
  const [showCue, setShowCue] = useState(false);
  const [includeChanged, setIncludeChanged] = useState(false);
  const [readyLooks, setReadyLooks] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    setIncludeChanged(diaryHasRatingChanges());
  }, []);

  useEffect(() => {
    const adopt = (look: string) => {
      setReadyLooks((current) => {
        if (current.has(look)) return current;
        const next = new Set(current);
        next.add(look);
        return next;
      });
    };

    for (const look of chapterReadyLooks()) adopt(look);

    const onReady = (event: Event) => {
      const look = (event as CustomEvent<string>).detail;
      if (typeof look === "string" && look) adopt(look);
    };

    window.addEventListener(CHAPTER_READY_EVENT, onReady);
    return () => window.removeEventListener(CHAPTER_READY_EVENT, onReady);
  }, []);

  const visibleChapters = chapters.filter((item) => item.name !== "Changed" || includeChanged);

  const onArrive = useCallback((index: number) => {
    setArrived(true);
    setChapter(index);
  }, []);

  useEffect(() => {
    const visible = chapters.filter((item) => item.name !== "Changed" || includeChanged);
    const item = visible[chapter];
    const last = chapter >= visible.length - 1;
    setShowCue(Boolean(arrived && item && readyLooks.has(item.look) && !last));
  }, [arrived, chapter, readyLooks, includeChanged]);

  return (
    <div className="story-scroll" data-font="type" data-finish="flat" style={midnightVars}>
      <style>{WRAPPED_LOOK_CSS}</style>
      {visibleChapters.map((chapterItem, index) => (
        <Beat
          key={chapterItem.name}
          look={chapterItem.look}
          eager={index === 0}
          index={index}
          onArrive={onArrive}
        >
          {chapterItem.node}
        </Beat>
      ))}

      {showCue && (
        <p className="pointer-events-none fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-0.5 text-xs font-semibold uppercase tracking-[0.2em]">
          Scroll
          <span className="animate-bounce text-3xl leading-none">↓</span>
        </p>
      )}

      <div className="story-dots pointer-events-none fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-2 sm:flex">
        {visibleChapters.map((chapterItem, index) => (
          <span
            key={chapterItem.name}
            data-on={index === chapter ? "true" : "false"}
            className="h-2 w-2 rounded-full border"
          />
        ))}
      </div>
    </div>
  );
}
