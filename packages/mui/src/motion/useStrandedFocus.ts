// Copied from packages/react/src/motion/useStrandedFocus.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";

/** The inert part of `root` that `element` sits in, if any. `root` itself does not count. */
function inertPartOf(root: HTMLElement, element: HTMLElement | null): Element | null {
  const part = element?.closest("[inert]") ?? null;
  return part && part !== root && root.contains(part) ? part : null;
}

/**
 * Remembers which element inside `rootRef` holds keyboard focus, and keeps remembering it just
 * after `inert` has pushed focus out, when the browser has already dropped it to the page.
 * The returned function says whether focus was stranded that way, once: call it from a layout
 * effect after any change that makes a part inert, and give focus a new home when it says yes.
 */
export function useStrandedFocus(rootRef: RefObject<HTMLElement | null>): () => boolean {
  const held = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onFocusIn = (event: FocusEvent) => {
      held.current = event.target as HTMLElement;
    };
    const onFocusOut = (event: FocusEvent) => {
      // Focus the person moved is theirs. Focus that `inert` pushed out is still ours to place.
      if (event.relatedTarget || !inertPartOf(root, held.current)) held.current = null;
    };
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    return () => {
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
    };
  }, [rootRef]);

  return useCallback(() => {
    const root = rootRef.current;
    if (!root || !inertPartOf(root, held.current)) return false;
    held.current = null;
    return true;
  }, [rootRef]);
}
