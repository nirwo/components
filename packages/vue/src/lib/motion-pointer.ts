import { prefersReducedMotion } from "../composables/usePrefersReducedMotion";

/** Pointer-follow effects are for mice and pens: a finger has no hover to follow. */
export function canFollowPointer(pointerType: string): boolean {
  return pointerType !== "touch" && !prefersReducedMotion();
}

/** Limits a number to the range between `min` and `max`. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
