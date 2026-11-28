// Copied from packages/react/src/motion/useAutoRotate.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export type AutoRotateOptions = {
  /** Rotation is wanted at all. */
  isEnabled: boolean;
  /** Paused from outside, e.g. by an `isPaused` prop. */
  isPaused: boolean;
  /** Milliseconds each position is held. */
  interval: number;
  /** Changes whenever the position changes, so the hold restarts. */
  position: number;
  onTick: () => void;
};

export type AutoRotate = {
  /** False when nothing will ever advance here: rotation is off, or the visitor asked for less motion. */
  canRotate: boolean;
  /** True while the timer is running. */
  isRotating: boolean;
  /** True once the user has pressed pause; only pressing play clears it. */
  isUserPaused: boolean;
  toggle: () => void;
};

type Blockers = { hover: boolean; focus: boolean; offscreen: boolean; hidden: boolean };

const ON_SCREEN_RATIO = 0.5;

/** True while anything outside the user's own pause button should hold rotation still. */
function useBlockers(rootRef: RefObject<HTMLElement | null>) {
  const blockers = useRef<Blockers>({ hover: false, focus: false, offscreen: false, hidden: false });
  const [isBlocked, setBlocked] = useState(true);

  const set = useCallback((patch: Partial<Blockers>) => {
    Object.assign(blockers.current, patch);
    setBlocked(Object.values(blockers.current).some(Boolean));
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onVisibility = () => set({ hidden: document.hidden });
    const onEnter = () => set({ hover: true });
    const onLeave = () => set({ hover: false });
    const onFocusIn = () => set({ focus: true });
    const onFocusOut = (event: FocusEvent) => set({ focus: root.contains(event.relatedTarget as Node | null) });
    const observer = new IntersectionObserver(
      ([entry]) => set({ offscreen: !entry || entry.intersectionRatio < ON_SCREEN_RATIO }),
      { threshold: ON_SCREEN_RATIO },
    );

    onVisibility();
    observer.observe(root);
    document.addEventListener("visibilitychange", onVisibility);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
    };
  }, [rootRef, set]);

  return { isBlocked, set };
}

/**
 * Timer for content that advances on its own. It holds still on hover, on keyboard focus, off
 * screen and in a hidden tab, and the user's pause wins over all of them. Under reduced motion
 * it never runs, and says so through `canRotate` so no pause button is offered for nothing.
 */
export function useAutoRotate(rootRef: RefObject<HTMLElement | null>, options: AutoRotateOptions): AutoRotate {
  const { isEnabled, isPaused, interval, position, onTick } = options;
  const { isBlocked, set } = useBlockers(rootRef);
  const [isUserPaused, setUserPaused] = useState(false);
  const tick = useRef(onTick);
  const isReduced = usePrefersReducedMotion();
  const canRotate = isEnabled && !isReduced;
  const isRotating = canRotate && !isPaused && !isUserPaused && !isBlocked;

  useEffect(() => {
    tick.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!isRotating) return;
    const timer = window.setTimeout(() => tick.current(), interval);
    return () => window.clearTimeout(timer);
  }, [isRotating, interval, position]);

  const toggle = useCallback(() => {
    // Pressing play is a clear request: start even though the pointer and focus are on the button.
    if (isUserPaused) set({ hover: false, focus: false });
    setUserPaused(!isUserPaused);
  }, [isUserPaused, set]);

  return { canRotate, isRotating, isUserPaused, toggle };
}
