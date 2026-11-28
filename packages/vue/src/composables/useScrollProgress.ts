import { onBeforeUnmount, onMounted, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

import type { ScrollProgressSource } from "../types/motion-scroll";

export type ScrollProgressOptions = {
  source: MaybeRefOrGetter<ScrollProgressSource>;
  /** Keep `aria-valuenow` in step with the scroll position. */
  isAnnounced: MaybeRefOrGetter<boolean>;
};

const PROGRESS_VAR = "--pz-scroll-progress";
const PERCENT = 100;
const PRECISION = 4;

/** Nearest ancestor that scrolls vertically, or null when the page itself is the scroller. */
function findScroller(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const overflow = getComputedStyle(node).overflowY;
    if (overflow === "auto" || overflow === "scroll") return node;
  }
  return null;
}

/** How far the scroller has travelled, from 0 to 1. */
function readProgress(scroller: HTMLElement | null): number {
  const box = scroller ?? document.documentElement;
  const distance = box.scrollHeight - box.clientHeight;
  if (distance <= 0) return 0;
  const offset = scroller ? scroller.scrollTop : window.scrollY;
  return Math.min(1, Math.max(0, offset / distance));
}

/** Starts following the scroll position for one element and returns the function that stops it. */
function follow(element: HTMLElement, source: ScrollProgressSource, isAnnounced: boolean): () => void {
  const hasTimeline = CSS.supports("animation-timeline: scroll()");
  if (hasTimeline && !isAnnounced) return () => undefined;

  const scroller = source === "page" ? null : findScroller(element);
  const target: HTMLElement | Window = scroller ?? window;
  let frame = 0;
  const write = () => {
    frame = 0;
    const progress = readProgress(scroller);
    if (!hasTimeline) element.style.setProperty(PROGRESS_VAR, progress.toFixed(PRECISION));
    if (isAnnounced) element.setAttribute("aria-valuenow", String(Math.round(progress * PERCENT)));
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(write);
  };

  schedule();
  target.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    target.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    element.style.removeProperty(PROGRESS_VAR);
  };
}

/**
 * Feeds a progress bar from a scroll position. Where CSS scroll timelines exist the bar moves
 * without script, so this only writes the custom property as a fallback, plus `aria-valuenow`
 * when the bar is a real progressbar. One write per frame at most, straight to the element.
 */
export function useScrollProgress(element: Readonly<Ref<HTMLElement | null>>, options: ScrollProgressOptions): void {
  let stop: (() => void) | null = null;
  const restart = () => {
    stop?.();
    stop = element.value ? follow(element.value, toValue(options.source), toValue(options.isAnnounced)) : null;
  };

  onMounted(() => {
    restart();
    watch([() => toValue(options.source), () => toValue(options.isAnnounced)], restart, { flush: "post" });
  });
  onBeforeUnmount(() => {
    stop?.();
    stop = null;
  });
}
