// Copied from packages/react/src/monitoring/trace.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
/** Shared maths for the small line charts in the monitoring group. */
export type TracePoint = { x: number; y: number };

export function scaleTrace(
  values: ReadonlyArray<number>,
  width: number,
  height: number,
  padding: number,
  domain?: { low: number; high: number },
): { points: TracePoint[]; low: number; high: number; toY: (value: number) => number } {
  const low = domain?.low ?? Math.min(...values);
  const high = domain?.high ?? Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? width / (values.length - 1) : 0;
  const toY = (value: number) => height - padding - ((value - low) / range) * (height - padding * 2);
  return { points: values.map((value, index) => ({ x: index * stepX, y: toY(value) })), low, high, toY };
}

export function linePath(points: ReadonlyArray<TracePoint>): string {
  return points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
}

export function areaPath(points: ReadonlyArray<TracePoint>, floor: number): string {
  if (points.length === 0) return "";
  const last = points[points.length - 1];
  return `${linePath(points)} L${last.x.toFixed(2)} ${floor} L${points[0].x.toFixed(2)} ${floor} Z`;
}
