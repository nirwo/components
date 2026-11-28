// Copied from packages/react/src/motion/useIsOnScreen.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * True while the element is in the viewport and the tab is visible. Starts true, so a loop
 * written in CSS runs before script arrives. Use it to stop loops nobody can see.
 */
export function useIsOnScreen(ref: RefObject<Element | null>): boolean {
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    const sync = () => setIsTabVisible(document.visibilityState === "visible");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  return isInView && isTabVisible;
}
