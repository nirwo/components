// Copied from packages/react/src/motion/useEnterView.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useState } from "react";
import type { RefObject } from "react";

export type EnterViewOptions = {
  /** Shrinks or grows the viewport edge that counts, in IntersectionObserver syntax. */
  rootMargin?: string;
  /** Stop watching after the first time the element is seen. */
  once?: boolean;
  /** Skip observing altogether. */
  isDisabled?: boolean;
};

/** Whether the element has scrolled into view. Starts false and only changes after mount. */
export function useEnterView(ref: RefObject<Element | null>, options: EnterViewOptions = {}): boolean {
  const { rootMargin = "0px", once = true, isDisabled = false } = options;
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (isDisabled || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, once, isDisabled]);

  return isInView;
}

/** True when any part of the element is inside the viewport right now. Call from effects only. */
export function isInViewport(element: Element): boolean {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}
