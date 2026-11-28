import { computed, onBeforeUnmount, onMounted, ref, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export type AutoRotateOptions = {
  /** Rotation is wanted at all. */
  isEnabled: MaybeRefOrGetter<boolean>;
  /** Paused from outside, e.g. by an `isPaused` prop. */
  isPaused: MaybeRefOrGetter<boolean>;
  /** Milliseconds each position is held. */
  interval: MaybeRefOrGetter<number>;
  /** Changes whenever the position changes, so the hold restarts. */
  position: MaybeRefOrGetter<number>;
  onTick: () => void;
};

export type AutoRotate = {
  /** False when nothing will ever advance here: rotation is off, or the visitor asked for less motion. */
  canRotate: Readonly<Ref<boolean>>;
  /** True while the timer is running. */
  isRotating: Readonly<Ref<boolean>>;
  /** True once the user has pressed pause; only pressing play clears it. */
  isUserPaused: Readonly<Ref<boolean>>;
  toggle: () => void;
};

type Blockers = { hover: boolean; focus: boolean; offscreen: boolean; hidden: boolean };

const ON_SCREEN_RATIO = 0.5;

/** True while anything outside the user's own pause button should hold rotation still. True until mounted. */
function useBlockers(root: Readonly<Ref<HTMLElement | null>>) {
  const blockers: Blockers = { hover: false, focus: false, offscreen: false, hidden: false };
  const isBlocked = ref(true);
  let listened: HTMLElement | null = null;
  let observer: IntersectionObserver | null = null;

  const set = (patch: Partial<Blockers>) => {
    Object.assign(blockers, patch);
    isBlocked.value = Object.values(blockers).some(Boolean);
  };
  const onVisibility = () => set({ hidden: document.hidden });
  const onEnter = () => set({ hover: true });
  const onLeave = () => set({ hover: false });
  const onFocusIn = () => set({ focus: true });
  const onFocusOut = (event: FocusEvent) => set({ focus: listened?.contains(event.relatedTarget as Node | null) ?? false });

  onMounted(() => {
    listened = root.value;
    if (!listened) return;
    observer = new IntersectionObserver(
      ([entry]) => set({ offscreen: !entry || entry.intersectionRatio < ON_SCREEN_RATIO }),
      { threshold: ON_SCREEN_RATIO },
    );
    onVisibility();
    observer.observe(listened);
    document.addEventListener("visibilitychange", onVisibility);
    listened.addEventListener("pointerenter", onEnter);
    listened.addEventListener("pointerleave", onLeave);
    listened.addEventListener("focusin", onFocusIn);
    listened.addEventListener("focusout", onFocusOut);
  });
  onBeforeUnmount(() => {
    if (!listened) return;
    observer?.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    listened.removeEventListener("pointerenter", onEnter);
    listened.removeEventListener("pointerleave", onLeave);
    listened.removeEventListener("focusin", onFocusIn);
    listened.removeEventListener("focusout", onFocusOut);
  });

  return { isBlocked, set };
}

/**
 * Timer for content that advances on its own. It holds still on hover, on keyboard focus, off
 * screen and in a hidden tab, and the user's pause wins over all of them. Under reduced motion
 * it never runs, and says so through `canRotate` so no pause button is offered for nothing.
 */
export function useAutoRotate(root: Readonly<Ref<HTMLElement | null>>, options: AutoRotateOptions): AutoRotate {
  const { isBlocked, set } = useBlockers(root);
  const isUserPaused = ref(false);
  const isReduced = usePrefersReducedMotion();
  const canRotate = computed(() => toValue(options.isEnabled) && !isReduced.value);
  const isRotating = computed(
    () => canRotate.value && !toValue(options.isPaused) && !isUserPaused.value && !isBlocked.value,
  );
  let timer = 0;

  // The hold starts over whenever rotation resumes, the interval changes or the position moves.
  watch(
    [isRotating, () => toValue(options.interval), () => toValue(options.position)],
    () => {
      window.clearTimeout(timer);
      if (isRotating.value) timer = window.setTimeout(options.onTick, toValue(options.interval));
    },
    { flush: "post" },
  );
  onBeforeUnmount(() => window.clearTimeout(timer));

  const toggle = () => {
    // Pressing play is a clear request: start even though the pointer and focus are on the button.
    if (isUserPaused.value) set({ hover: false, focus: false });
    isUserPaused.value = !isUserPaused.value;
  };

  return { canRotate, isRotating, isUserPaused, toggle };
}
