// Copied from packages/react/src/motion/pointerMotion.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Whether the person asked for less motion. Call it in effects and handlers only. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Pointer-follow effects are for mice and pens: a finger has no hover to follow. */
export function canFollowPointer(pointerType: string): boolean {
  return pointerType !== "touch" && !prefersReducedMotion();
}

/** Limits a number to the range between `min` and `max`. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
