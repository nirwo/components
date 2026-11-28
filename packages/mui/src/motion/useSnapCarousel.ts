// Copied from packages/react/src/motion/useSnapCarousel.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export type SnapCarousel = {
  viewportRef: RefObject<HTMLDivElement | null>;
  /** Index of the first slide in view. */
  index: number;
  /** How many slides fit in view. Known after mount; 1 before. */
  perView: number;
  /** False until the viewport has been measured, so server markup never hides a slide. */
  isReady: boolean;
  /** Scrolls a slide to the leading edge: smoothly, or at once when `isInstant` or under reduced motion. */
  goTo: (index: number, isInstant?: boolean) => void;
};

/** A slide counts as in view once this much of it shows. */
const VISIBLE_RATIO = 0.6;
/** Scrolling has settled after this long without a scroll event. */
const SETTLE_MS = 140;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function slidesOf(viewport: HTMLElement): HTMLElement[] {
  return Array.from(viewport.children) as HTMLElement[];
}

/** Slides that fit side by side, from the viewport, slide and gap widths. */
function measurePerView(viewport: HTMLElement): number {
  const slide = viewport.firstElementChild as HTMLElement | null;
  if (!slide || slide.offsetWidth === 0) return 1;
  const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
  return Math.max(1, Math.round((viewport.clientWidth + gap) / (slide.offsetWidth + gap)));
}

/** Watches which slides are in view and reports the first one. */
function useFirstVisible(viewportRef: RefObject<HTMLElement | null>, count: number): number {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const visible = new Set<number>();
    const slides = slidesOf(viewport);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slideIndex = slides.indexOf(entry.target as HTMLElement);
          if (entry.intersectionRatio >= VISIBLE_RATIO) visible.add(slideIndex);
          else visible.delete(slideIndex);
        }
        if (visible.size > 0) setIndex(Math.min(...visible));
      },
      { root: viewport, threshold: VISIBLE_RATIO },
    );
    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [viewportRef, count]);

  return index;
}

/** Calls `onSettle` with the resting index each time native scrolling comes to a stop. */
function useSettledIndex(carousel: Pick<SnapCarousel, "viewportRef" | "index">, onSettle?: (index: number) => void) {
  const { viewportRef, index } = carousel;
  const latest = useRef({ index, onSettle, reported: index });

  useEffect(() => {
    latest.current.index = index;
    latest.current.onSettle = onSettle;
  }, [index, onSettle]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let timer = 0;
    const settle = () => {
      const state = latest.current;
      if (state.index === state.reported) return;
      state.reported = state.index;
      state.onSettle?.(state.index);
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_MS);
    };
    viewport.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      viewport.removeEventListener("scroll", onScroll);
    };
  }, [viewportRef]);
}

/**
 * State for a carousel whose movement is native scroll snapping: which slide leads, how many
 * fit, and a `goTo` that scrolls there. Touch, trackpad and momentum stay the browser's own.
 */
export function useSnapCarousel(count: number, onSettle?: (index: number) => void): SnapCarousel {
  const viewportRef = useRef<HTMLDivElement>(null);
  const index = useFirstVisible(viewportRef, count);
  const [perView, setPerView] = useState(1);
  const [isReady, setReady] = useState(false);
  useSettledIndex({ viewportRef, index }, onSettle);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      setPerView(measurePerView(viewport));
      setReady(true);
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [count]);

  const goTo = useCallback((target: number, isInstant = false) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const slides = slidesOf(viewport);
    const slide = slides[Math.min(slides.length - 1, Math.max(0, target))];
    const first = slides[0];
    if (!slide || !first) return;
    // The difference of two offsets is signed the same way as scrollLeft, in both directions of text.
    const left = slide.offsetLeft - first.offsetLeft;
    viewport.scrollTo({ left, behavior: isInstant || prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  return { viewportRef, index, perView, isReady, goTo };
}
