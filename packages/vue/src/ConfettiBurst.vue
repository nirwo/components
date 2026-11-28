<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

import { prefersReducedMotion } from "./composables/usePrefersReducedMotion";
import { clamp } from "./lib/motion-pointer";

import type { ConfettiBurstHandle } from "./types/motion-light";

const DEFAULT_COUNT = 28;
const MAX_PER_BURST = 48;
const MAX_LIVE = 96;
const DEFAULT_SPREAD_PX = 120;
const FULL_TURN_RAD = Math.PI * 2;
/** Skews the burst upward, so it reads as thrown rather than dropped. */
const UPWARD_BIAS = 0.45;
const MIN_REACH = 0.35;
const MAX_SPIN_DEG = 540;
const MAX_DELAY_MS = 90;
const LIFETIME_MS = 1400;
/** How far around the anchor bits are painted, in spreads: a little more than the furthest one falls. */
const REACH_PER_SPREAD = 2;
const TONES = ["hue", "warm", "cool", "hue", "spark"] as const;
const SHAPES = ["chip", "dot", "strip"] as const;

/**
 * A celebratory burst of particles in the hue, its neighbours and the spark. Put it inside the
 * thing being celebrated (a `position: relative` wrapper around the button works well) and fire
 * it through a template ref: `confetti.value?.burst()`. The particles are decorative: hidden from
 * assistive tech, never in the way of a click, removed when they land, and absent under reduced
 * motion, so announce the success in text as well. They are anchored to this element, so they
 * stay with it through scrolling and inside transformed parents, and are cut off outside their
 * own reach so they never add scroll. Browsers without `overflow-clip-margin` place them against
 * the viewport instead.
 */
const props = withDefaults(
  defineProps<{
    /** Particles per burst, capped at 48. */
    count?: number;
    /** Roughly how far, in px, the particles travel. */
    spread?: number;
  }>(),
  { count: DEFAULT_COUNT, spread: DEFAULT_SPREAD_PX },
);

const anchor = ref<HTMLElement | null>(null);
const timers = new Set<number>();
const vars = computed(() => ({ "--pz-confetti-reach": `${Math.max(0, props.spread) * REACH_PER_SPREAD}px` }));

function pick<Item>(items: ReadonlyArray<Item>): Item {
  return items[Math.floor(Math.random() * items.length)] as Item;
}

function createParticle(origin: DOMRect, spread: number): HTMLElement {
  const particle = document.createElement("i");
  const angle = Math.random() * FULL_TURN_RAD;
  const reach = spread * (MIN_REACH + Math.random() * (1 - MIN_REACH));
  particle.className = "pz-confetti__bit";
  particle.dataset.tone = pick(TONES);
  particle.dataset.shape = pick(SHAPES);
  particle.style.setProperty("--pz-bit-left", `${origin.left}px`);
  particle.style.setProperty("--pz-bit-top", `${origin.top}px`);
  particle.style.setProperty("--pz-bit-x", `${Math.cos(angle) * reach}px`);
  particle.style.setProperty("--pz-bit-y", `${Math.sin(angle) * reach - spread * UPWARD_BIAS}px`);
  particle.style.setProperty("--pz-bit-fall", `${spread}px`);
  particle.style.setProperty("--pz-bit-spin", `${(Math.random() - 1 / 2) * 2 * MAX_SPIN_DEG}deg`);
  particle.style.setProperty("--pz-bit-delay", `${Math.random() * MAX_DELAY_MS}ms`);
  return particle;
}

/** Fires one burst from where the component sits. Does nothing under reduced motion. */
function burst() {
  const element = anchor.value;
  if (!element || prefersReducedMotion()) return;
  const room = MAX_LIVE - element.childElementCount;
  const amount = Math.min(clamp(Math.round(props.count), 0, MAX_PER_BURST), room);
  const origin = element.getBoundingClientRect();
  const bits = Array.from({ length: Math.max(0, amount) }, () => createParticle(origin, props.spread));
  element.append(...bits);
  const timer = window.setTimeout(() => {
    bits.forEach((bit) => bit.remove());
    timers.delete(timer);
  }, LIFETIME_MS);
  timers.add(timer);
}

onBeforeUnmount(() => {
  timers.forEach((timer) => window.clearTimeout(timer));
  timers.clear();
});

defineExpose<ConfettiBurstHandle>({ burst });
</script>

<template>
  <span ref="anchor" class="pz-confetti" :style="vars" aria-hidden="true" />
</template>
