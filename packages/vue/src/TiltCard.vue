<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

import { canFollowPointer, clamp } from "./lib/motion-pointer";

const DEFAULT_MAX_TILT_DEG = 7;
const TILT_LIMIT_DEG = 10;
const CENTRE = 0.5;
const FULL_SWING = 2;
const PERCENT = 100;
/** Scrolling anywhere on the page can move the card, so listen on the way down to every scroller. */
const SCROLL_OPTIONS = { capture: true, passive: true };

type Point = { x: number; y: number };
type PointerHandlers = { tilt: (event: PointerEvent) => void; settle: () => void };

/**
 * A card that tilts toward the pointer in 3D, with a soft glare that follows it and its content
 * lifted slightly off the surface. Mouse and pen only. Keyboard focus inside the card gives a
 * small static lift instead, and reduced motion leaves the card flat.
 */
const props = withDefaults(
  defineProps<{
    /** Largest tilt in degrees, reached at the card's edges. Capped at 10. */
    maxTilt?: number;
  }>(),
  { maxTilt: DEFAULT_MAX_TILT_DEG },
);

const root = ref<HTMLElement | null>(null);
const vars = computed(() => ({ "--pz-tilt-max": `${clamp(props.maxTilt, 0, TILT_LIMIT_DEG)}deg` }));
let stopFollowing: (() => void) | null = null;

/** Writes the tilt and glare position for a pointer at `point`, as shares of the card's box. */
function writeTilt(element: HTMLElement, box: DOMRect, point: Point) {
  const acrossX = clamp((point.x - box.left) / box.width, 0, 1);
  const acrossY = clamp((point.y - box.top) / box.height, 0, 1);
  element.setAttribute("data-tilting", "");
  element.style.setProperty("--pz-tilt-x", String((acrossX - CENTRE) * FULL_SWING));
  element.style.setProperty("--pz-tilt-y", String((acrossY - CENTRE) * FULL_SWING));
  element.style.setProperty("--pz-mx", `${acrossX * PERCENT}%`);
  element.style.setProperty("--pz-my", `${acrossY * PERCENT}%`);
}

function clearTilt(element: HTMLElement) {
  element.removeAttribute("data-tilting");
  element.style.removeProperty("--pz-tilt-x");
  element.style.removeProperty("--pz-tilt-y");
}

/** Wires the pointer handlers to the element and returns a function that takes them off again. */
function listen(element: HTMLElement, handlers: PointerHandlers): () => void {
  element.addEventListener("pointermove", handlers.tilt);
  element.addEventListener("pointerleave", handlers.settle);
  element.addEventListener("pointercancel", handlers.settle);
  return () => {
    handlers.settle();
    element.removeEventListener("pointermove", handlers.tilt);
    element.removeEventListener("pointerleave", handlers.settle);
    element.removeEventListener("pointercancel", handlers.settle);
  };
}

/**
 * Tilts `element` toward the pointer until it leaves, and returns the cleanup. The card's box is
 * measured at most once a frame, and again whenever the page scrolls or resizes under a pointer
 * that is holding still, so the tilt never works from where the card used to be.
 */
function followPointer(element: HTMLElement): () => void {
  let box: DOMRect | null = null;
  let point: Point | null = null;
  let frame = 0;
  const draw = () => {
    if (!point) return;
    box ??= element.getBoundingClientRect();
    writeTilt(element, box, point);
  };
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  const remeasure = () => {
    box = null;
    redraw();
  };
  const settle = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", remeasure, SCROLL_OPTIONS);
    window.removeEventListener("resize", remeasure);
    box = null;
    point = null;
    clearTilt(element);
  };
  const tilt = (event: PointerEvent) => {
    if (!canFollowPointer(event.pointerType)) return;
    if (!point) {
      window.addEventListener("scroll", remeasure, SCROLL_OPTIONS);
      window.addEventListener("resize", remeasure);
    }
    point = { x: event.clientX, y: event.clientY };
    redraw();
  };
  return listen(element, { tilt, settle });
}

onMounted(() => {
  if (root.value) stopFollowing = followPointer(root.value);
});
onBeforeUnmount(() => {
  stopFollowing?.();
  stopFollowing = null;
});
</script>

<template>
  <div ref="root" class="pz-tilt" :style="vars">
    <div class="pz-tilt__card">
      <div class="pz-tilt__content"><slot /></div>
      <span class="pz-tilt__glare" aria-hidden="true" />
    </div>
  </div>
</template>
