"use client";

import { useEffect } from "react";

export const CHAPTER_READY_EVENT = "wrapped-chapter-ready";

const readyLooks = new Set<string>();

export function signalChapterReady(look: string) {
  readyLooks.add(look);
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CHAPTER_READY_EVENT, { detail: look }));
}

export function resetChapterReady() {
  readyLooks.clear();
}

export function chapterReadyLooks() {
  return readyLooks;
}

export function useChapterReady(look: string, ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    signalChapterReady(look);
  }, [look, ready]);
}
