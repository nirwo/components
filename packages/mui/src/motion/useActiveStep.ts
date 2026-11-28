// Copied from packages/react/src/motion/useActiveStep.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

export type ActiveStepOptions = {
  /** Selector for the step elements inside the root. Each needs a `data-index`. */
  selector: string;
  /** Changes whenever steps are added, removed or reordered, so they are observed again. */
  stepsKey: string;
  onChange?: (index: number) => void;
};

export type ActiveStep = {
  /** Index of the step on the middle of the viewport. 0 on the server and until the first reading. */
  active: number;
  /** False on the server and in the first client render, true once the scroll position has been read. */
  isEnhanced: boolean;
};

/** A zero-height line across the middle of the viewport: a step is active while it crosses it. */
const MIDLINE_MARGIN = "-50% 0px -50% 0px";

function indexOf(element: Element): number {
  return Number((element as HTMLElement).dataset.index);
}

/** A step that takes keyboard focus becomes the active one, wherever it is on screen. */
function useFocusedStep(rootRef: RefObject<HTMLElement | null>, selector: string, activate: (index: number) => void) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onFocus = (event: FocusEvent) => {
      const step = (event.target as HTMLElement).closest("[data-step]");
      const text = step?.querySelector(selector);
      if (text) activate(indexOf(text));
    };
    root.addEventListener("focusin", onFocus);
    return () => root.removeEventListener("focusin", onFocus);
  }, [rootRef, selector, activate]);
}

/**
 * Tracks which step sits on the middle of the viewport, or holds keyboard focus. `isEnhanced`
 * turns true together with the first reading of the scroll position, so styles that hide inactive
 * media only apply when script runs, and never for a frame with the wrong step showing.
 */
export function useActiveStep(rootRef: RefObject<HTMLElement | null>, options: ActiveStepOptions): ActiveStep {
  const { selector, stepsKey, onChange } = options;
  const [active, setActive] = useState(0);
  const [isEnhanced, setIsEnhanced] = useState(false);
  const latest = useRef({ active: 0, onChange });

  useEffect(() => {
    latest.current.onChange = onChange;
  }, [onChange]);

  const activate = useCallback((index: number) => {
    if (Number.isNaN(index) || index === latest.current.active) return;
    latest.current.active = index;
    setActive(index);
    latest.current.onChange?.(index);
  }, []);

  // Steps are observed again whenever the set of steps changes, so ones added later can become active.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const crossing = entries.find((entry) => entry.isIntersecting);
        if (crossing) activate(indexOf(crossing.target));
        setIsEnhanced(true);
      },
      { rootMargin: MIDLINE_MARGIN },
    );
    root.querySelectorAll(selector).forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [rootRef, selector, stepsKey, activate]);

  useFocusedStep(rootRef, selector, activate);

  return { active, isEnhanced };
}
