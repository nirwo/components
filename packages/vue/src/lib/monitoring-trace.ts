/** Shared maths for the small line charts in the monitoring group. Gives the same numbers as React. */
export interface TracePoint {
  x: number;
  y: number;
}

export interface TraceBox {
  width: number;
  height: number;
  padding: number;
}

export interface Trace {
  points: TracePoint[];
  low: number;
  high: number;
  toY: (value: number) => number;
}

const COORDINATE_DIGITS = 2;

/** Places the values across the box, oldest on the left. Without `domain` the lowest and highest values fill it. */
export function scaleTrace(values: ReadonlyArray<number>, box: TraceBox, domain?: { low: number; high: number }): Trace {
  const { width, height, padding } = box;
  const low = domain?.low ?? Math.min(...values);
  const high = domain?.high ?? Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? width / (values.length - 1) : 0;
  const toY = (value: number) => height - padding - ((value - low) / range) * (height - padding * 2);
  return { points: values.map((value, index) => ({ x: index * stepX, y: toY(value) })), low, high, toY };
}

export function linePath(points: ReadonlyArray<TracePoint>): string {
  return points
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(COORDINATE_DIGITS)} ${point.y.toFixed(COORDINATE_DIGITS)}`)
    .join(" ");
}

export function areaPath(points: ReadonlyArray<TracePoint>, floor: number): string {
  if (points.length === 0) return "";
  const last = points[points.length - 1];
  const first = points[0];
  return `${linePath(points)} L${last.x.toFixed(COORDINATE_DIGITS)} ${floor} L${first.x.toFixed(COORDINATE_DIGITS)} ${floor} Z`;
}
