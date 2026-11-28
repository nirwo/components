import { onBeforeUnmount, onMounted, ref, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

import { prefersReducedMotion } from "./usePrefersReducedMotion";

export type SnapCarousel = {
  /** Bind to the scrolling element whose children are the slides. */
  viewport: Ref<HTMLElement | null>;
  /** Index of the first slide in view. */
  index: Readonly<Ref<number>>;
  /** How many slides fit in view. Known after mount; 1 before. */
  perView: Readonly<Ref<number>>;
  /** False until the viewport has been measured, so server markup never hides a slide. */
  isReady: Readonly<Ref<boolean>>;
  /** Scrolls a slide to the leading edge: smoothly, or at once when `isInstant` or under reduced motion. */
  goTo: (index: number, isInstant?: boolean) => void;
};

/** A slide counts as in view once this much of it shows. */
const VISIBLE_RATIO = 0.6;
/** Scrolling has settled after this long without a scroll event. */
const SETTLE_MS = 140;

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

/** Watches which slides are in view and writes the first one to `index`. Returns the observer. */
function watchFirstVisible(viewport: HTMLElement, index: Ref<number>): IntersectionObserver {
  const visible = new Set<number>();
  const slides = slidesOf(viewport);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const slideIndex = slides.indexOf(entry.target as HTMLElement);
        if (entry.intersectionRatio >= VISIBLE_RATIO) visible.add(slideIndex);
        else visible.delete(slideIndex);
      }
      if (visible.size > 0) index.value = Math.min(...visible);
    },
    { root: viewport, threshold: VISIBLE_RATIO },
  );
  slides.forEach((slide) => observer.observe(slide));
  return observer;
}

/** Scrolls a slide of the viewport to its leading edge. */
function scrollToSlide(viewport: HTMLElement, target: number, isInstant: boolean): void {
  const slides = slidesOf(viewport);
  const slide = slides[Math.min(slides.length - 1, Math.max(0, target))];
  const first = slides[0];
  if (!slide || !first) return;
  // The difference of two offsets is signed the same way as scrollLeft, in both directions of text.
  const left = slide.offsetLeft - first.offsetLeft;
  viewport.scrollTo({ left, behavior: isInstant || prefersReducedMotion() ? "auto" : "smooth" });
}

/**
 * State for a carousel whose movement is native scroll snapping: which slide leads, how many
 * fit, and a `goTo` that scrolls there. Touch, trackpad and momentum stay the browser's own.
 * `onSettle` gets the resting index each time native scrolling comes to a stop on a new slide.
 */
export function useSnapCarousel(count: MaybeRefOrGetter<number>, onSettle?: (index: number) => void): SnapCarousel {
  const viewport = ref<HTMLElement | null>(null);
  const index = ref(0);
  const perView = ref(1);
  const isReady = ref(false);
  let reported = 0;
  let settleTimer = 0;
  let listened: HTMLElement | null = null;
  let slideObserver: IntersectionObserver | null = null;
  let sizeObserver: ResizeObserver | null = null;

  const settle = () => {
    if (index.value === reported) return;
    reported = index.value;
    onSettle?.(reported);
  };
  const onScroll = () => {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, SETTLE_MS);
  };
  const disconnect = () => {
    slideObserver?.disconnect();
    sizeObserver?.disconnect();
  };
  // Slides are observed again whenever their number changes, and the viewport is measured afresh.
  const observe = () => {
    disconnect();
    const element = viewport.value;
    if (!element) return;
    slideObserver = watchFirstVisible(element, index);
    sizeObserver = new ResizeObserver(() => {
      perView.value = measurePerView(element);
      isReady.value = true;
    });
    sizeObserver.observe(element);
  };

  onMounted(() => {
    observe();
    listened = viewport.value;
    listened?.addEventListener("scroll", onScroll, { passive: true });
    watch(() => toValue(count), observe, { flush: "post" });
  });
  onBeforeUnmount(() => {
    disconnect();
    window.clearTimeout(settleTimer);
    listened?.removeEventListener("scroll", onScroll);
  });

  const goTo = (target: number, isInstant = false) => {
    if (viewport.value) scrollToSlide(viewport.value, target, isInstant);
  };

  return { viewport, index, perView, isReady, goTo };
}
