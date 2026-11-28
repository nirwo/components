// Copied from packages/react/src/motion/useEntrance.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

import { isInViewport, useEnterView } from "./useEnterView";
import { prefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * `idle`: script has not touched the element, so server markup and CSS decide what shows.
 * `waiting`: hidden, off-screen, ready to play. `in`: playing or finished.
 */
export type EntranceState = "idle" | "waiting" | "in";

export type EntranceOptions = {
  /** Play the first time only. When false it resets each time the element leaves. */
  once?: boolean;
  isDisabled?: boolean;
};

/**
 * Decides when an entrance may play. An element already on screen at mount is never hidden by
 * script, so nothing that was readable flickers away; one below the fold waits for the scroll.
 * It plays as soon as any part of the element shows: the viewport is watched edge to edge, with
 * no margin, so nothing on screen can stay hidden, not even the last thing on a short page.
 */
export function useEntrance(ref: RefObject<Element | null>, options: EntranceOptions = {}): EntranceState {
  const { once = true, isDisabled = false } = options;
  const [isArmed, setIsArmed] = useState(false);
  const [hasBeenSeen, setHasBeenSeen] = useState(false);
  const isSeen = useEnterView(ref, { once, isDisabled });

  useLayoutEffect(() => {
    const element = ref.current;
    if (isDisabled || !element || prefersReducedMotion()) return;
    if (!isInViewport(element)) setIsArmed(true);
  }, [ref, isDisabled]);

  if (isSeen && !hasBeenSeen) setHasBeenSeen(true);
  if (isDisabled) return "idle";
  if (isSeen) return "in";
  return isArmed || hasBeenSeen ? "waiting" : "idle";
}
