// Copied from packages/react/src/ConfettiBurst.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import type { CSSProperties, Ref } from "react";

import { cx } from "./cx";
import { clamp, prefersReducedMotion } from "./motion/pointerMotion";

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

export type ConfettiBurstHandle = {
  /** Fires one burst from where the component sits. Does nothing under reduced motion. */
  burst: () => void;
};

export type ConfettiBurstProps = {
  /** Call `ref.current?.burst()` from the handler of the action being celebrated. */
  ref?: Ref<ConfettiBurstHandle>;
  /** Particles per burst, capped at 48. */
  count?: number;
  /** Roughly how far, in px, the particles travel. */
  spread?: number;
  className?: string;
};

function pick<Item>(items: ReadonlyArray<Item>): Item {
  return items[Math.floor(Math.random() * items.length)];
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

/**
 * A celebratory burst of particles in the hue, its neighbours and the spark. Put it inside the
 * thing being celebrated (a `position: relative` wrapper around the button works well) and fire
 * it through its ref. The particles are decorative: hidden from assistive tech, never in the way
 * of a click, removed when they land, and absent under reduced motion, so announce the success
 * in text as well. They are anchored to this element, so they stay with it through scrolling and
 * inside transformed parents, and are cut off outside their own reach so they never add scroll.
 * Browsers without `overflow-clip-margin` place them against the viewport instead.
 */
export function ConfettiBurst({ ref, count = DEFAULT_COUNT, spread = DEFAULT_SPREAD_PX, className }: ConfettiBurstProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useImperativeHandle(ref, () => ({
    burst: () => {
      const element = anchor.current;
      if (!element || prefersReducedMotion()) return;
      const room = MAX_LIVE - element.childElementCount;
      const amount = Math.min(clamp(Math.round(count), 0, MAX_PER_BURST), room);
      const origin = element.getBoundingClientRect();
      const bits = Array.from({ length: Math.max(0, amount) }, () => createParticle(origin, spread));
      element.append(...bits);
      const timer = window.setTimeout(() => {
        bits.forEach((bit) => bit.remove());
        timers.current.delete(timer);
      }, LIFETIME_MS);
      timers.current.add(timer);
    },
  }));

  const vars = { "--pz-confetti-reach": `${Math.max(0, spread) * REACH_PER_SPREAD}px` } as CSSProperties;

  return <span ref={anchor} className={cx("pz-confetti", className)} style={vars} aria-hidden="true" />;
}
