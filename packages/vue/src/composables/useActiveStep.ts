import { onBeforeUnmount, onMounted, ref, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

export type ActiveStepOptions = {
  /** Selector for the step elements inside the root. Each needs a `data-index`. */
  selector: string;
  /** Changes whenever steps are added, removed or reordered, so they are observed again. */
  stepsKey: MaybeRefOrGetter<string>;
  onChange?: (index: number) => void;
};

export type ActiveStep = {
  /** Index of the step on the middle of the viewport. 0 on the server and until the first reading. */
  active: Readonly<Ref<number>>;
  /** False on the server and in the first client render, true once the scroll position has been read. */
  isEnhanced: Readonly<Ref<boolean>>;
};

/** A zero-height line across the middle of the viewport: a step is active while it crosses it. */
const MIDLINE_MARGIN = "-50% 0px -50% 0px";

function indexOf(element: Element): number {
  return Number((element as HTMLElement).dataset.index);
}

/**
 * Tracks which step sits on the middle of the viewport, or holds keyboard focus. `isEnhanced`
 * turns true together with the first reading of the scroll position, so styles that hide inactive
 * media only apply when script runs, and never for a frame with the wrong step showing.
 */
export function useActiveStep(root: Readonly<Ref<HTMLElement | null>>, options: ActiveStepOptions): ActiveStep {
  const { selector, onChange } = options;
  const active = ref(0);
  const isEnhanced = ref(false);
  let observer: IntersectionObserver | null = null;
  let listened: HTMLElement | null = null;

  const activate = (index: number) => {
    if (Number.isNaN(index) || index === active.value) return;
    active.value = index;
    onChange?.(index);
  };
  /** A step that takes keyboard focus becomes the active one, wherever it is on screen. */
  const onFocus = (event: FocusEvent) => {
    const step = (event.target as HTMLElement).closest("[data-step]");
    const text = step?.querySelector(selector);
    if (text) activate(indexOf(text));
  };
  const onCross = (entries: IntersectionObserverEntry[]) => {
    const crossing = entries.find((entry) => entry.isIntersecting);
    if (crossing) activate(indexOf(crossing.target));
    isEnhanced.value = true;
  };
  // Steps are observed again whenever the set of steps changes, so ones added later can become active.
  const observe = () => {
    observer?.disconnect();
    observer = null;
    if (!root.value) return;
    observer = new IntersectionObserver(onCross, { rootMargin: MIDLINE_MARGIN });
    for (const step of root.value.querySelectorAll(selector)) observer.observe(step);
  };

  onMounted(() => {
    observe();
    listened = root.value;
    listened?.addEventListener("focusin", onFocus);
    watch(() => toValue(options.stepsKey), observe, { flush: "post" });
  });
  onBeforeUnmount(() => {
    observer?.disconnect();
    listened?.removeEventListener("focusin", onFocus);
  });

  return { active, isEnhanced };
}
