import type { DonutSegment } from "../types/display";

const MAX_SEGMENTS = 5;
const GAP = 1.5;
const MIN_ARC = 0.5;
const PERCENT = 100;

export const DONUT_VIEW_SIZE = 100;
export const DONUT_RADIUS = 40;
export const DONUT_PATH_LENGTH = 100;

export interface DonutArc extends DonutSegment {
  index: number;
  /** Value for `stroke-dasharray`. */
  dashArray: string;
  /** Value for `stroke-dashoffset`. */
  dashOffset: number;
  /** Share of the total as a whole percentage. */
  percent: number;
}

function foldSegments(segments: ReadonlyArray<DonutSegment>, otherLabel: string): DonutSegment[] {
  const positive = segments.filter((segment) => segment.value > 0);
  if (positive.length <= MAX_SEGMENTS) return positive;
  const kept = positive.slice(0, MAX_SEGMENTS - 1);
  const rest = positive.slice(MAX_SEGMENTS - 1).reduce((sum, segment) => sum + segment.value, 0);
  return [...kept, { label: otherLabel, value: rest }];
}

/** The total and one arc per segment, with segments beyond the fifth added together under `otherLabel`. */
export function computeDonut(segments: ReadonlyArray<DonutSegment>, otherLabel: string) {
  const folded = foldSegments(segments, otherLabel);
  const total = folded.reduce((sum, segment) => sum + segment.value, 0);
  const gap = folded.length > 1 ? GAP : 0;
  let start = 0;
  const arcs: DonutArc[] = folded.map((segment, index) => {
    const share = (segment.value / total) * DONUT_PATH_LENGTH;
    const length = Math.max(MIN_ARC, share - gap);
    const dashOffset = -(start + gap / 2);
    start += share;
    const dashArray = `${length} ${DONUT_PATH_LENGTH - length}`;
    return { ...segment, index, dashArray, dashOffset, percent: Math.round((segment.value / total) * PERCENT) };
  });
  return { total, arcs };
}
