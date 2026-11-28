// Ported from packages/react/src/NumberStepper.tsx: the html module keeps these private.

export interface NumberRange {
  min: number;
  max: number;
  step: number;
}

/** How many digits the step has after the decimal point, e.g. 0.25 has 2. */
export function countDecimals(step: number): number {
  return String(step).split(".")[1]?.length ?? 0;
}

/** Clamps to the range and trims floating-point noise to the precision of `step`. */
export function tidyNumber(raw: number, { min, max, step }: NumberRange): number {
  const clamped = Math.min(max, Math.max(min, raw));
  return Number(clamped.toFixed(countDecimals(step)));
}
