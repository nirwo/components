import { finite } from "./guard";

/** Geometry and text of a progress ring, shared with the `.pz-ring` recipe and `setProgress` in @prism/html. */
export type RingFormat = (value: number, max: number) => string;

export interface RingMeasure {
  /** `max`, or 1 when `max` is not positive. */
  max: number;
  /** `value` clamped to 0..max. */
  value: number;
  /** Value of the fill circle's stroke-dasharray. */
  dashArray: string;
  /** Text for the centre and for assistive tech. */
  text: string;
}

const VIEW_BOX = 100;
const CENTRE = VIEW_BOX / 2;
const STROKE = 10;
/** The arc is normalised to this length so the dash maths is a plain percentage. */
const PATH_LENGTH = 100;

export const RING_VIEW_BOX = `0 0 ${VIEW_BOX} ${VIEW_BOX}`;
export const RING_CIRCLE = { cx: CENTRE, cy: CENTRE, r: CENTRE - STROKE / 2, pathLength: PATH_LENGTH };

const formatPercent: RingFormat = (value, max) => `${Math.round((value / max) * PATH_LENGTH)}%`;

export function measureRing(value: number, max: number, format: RingFormat = formatPercent): RingMeasure {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(finite("ProgressRing value", value), 0), safeMax);
  return {
    max: safeMax,
    value: clamped,
    dashArray: `${(clamped / safeMax) * PATH_LENGTH} ${PATH_LENGTH}`,
    text: format(clamped, safeMax),
  };
}
