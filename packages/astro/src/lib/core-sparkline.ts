// Ported from packages/html/src/core-2.js (setSparklineValues), which writes to the DOM and so
// cannot run on the server. Keep the constants and the maths in step with it.
const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 32;
const PADDING_Y = 3;
const PATH_DECIMALS = 2;
const PERCENT = 100;

export interface SparklineGeometry {
  viewBox: string;
  /** Path data for the trend line. */
  line: string;
  /** Path data for the filled area under the line. */
  area: string;
  /** Position of the dot on the latest reading, as percentages of the plot. */
  dotX: number;
  dotY: number;
  latest: number;
  low: number;
  high: number;
}

/** Turns one or more finite numbers, oldest first, into the drawing of a Sparkline. */
export function sparklineGeometry(values: ReadonlyArray<number>): SparklineGeometry {
  if (values.length === 0 || !values.every(Number.isFinite)) {
    throw new TypeError(`Prism: a sparkline needs one or more finite numbers, got "${values.join(",")}".`);
  }
  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? VIEW_WIDTH / (values.length - 1) : 0;
  const points = values.map((value, index) => ({
    x: index * stepX,
    y: VIEW_HEIGHT - PADDING_Y - ((value - low) / range) * (VIEW_HEIGHT - PADDING_Y * 2),
  }));
  const line = points
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(PATH_DECIMALS)} ${point.y.toFixed(PATH_DECIMALS)}`)
    .join(" ");
  const last = points[points.length - 1]!;

  return {
    viewBox: `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`,
    line,
    area: `${line} L${VIEW_WIDTH} ${VIEW_HEIGHT} L0 ${VIEW_HEIGHT} Z`,
    dotX: last.x,
    dotY: (last.y / VIEW_HEIGHT) * PERCENT,
    latest: values[values.length - 1]!,
    low,
    high,
  };
}
