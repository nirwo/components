import type { RevenueRange } from "../types/widgets";

export const CHART_WIDTH = 100;
export const CHART_HEIGHT = 40;
const PADDING_Y = 3;
const PERCENT = 100;

export interface RevenueChange {
  direction: "up" | "down" | "flat";
  text: string;
}

export interface RevenueChart {
  low: number;
  high: number;
  /** Path data for the line across the readings. */
  line: string;
  /** Path data for the filled area under the line. */
  area: string;
}

/** Says in words how a period compares with the one before it. */
export function describeRevenueChange(range: RevenueRange): RevenueChange {
  if (range.previousAmount <= 0) return { direction: "flat", text: `Nothing to compare from the previous ${range.label}` };
  const percent = ((range.amount - range.previousAmount) / range.previousAmount) * PERCENT;
  const size = `${Math.abs(percent).toFixed(1)}%`;
  if (percent > 0) return { direction: "up", text: `Up ${size} on the previous ${range.label}` };
  if (percent < 0) return { direction: "down", text: `Down ${size} on the previous ${range.label}` };
  return { direction: "flat", text: `Level with the previous ${range.label}` };
}

/** Scales a series of two or more readings into the chart's view box. */
export function chartOf(series: ReadonlyArray<number>): RevenueChart {
  const low = Math.min(...series);
  const high = Math.max(...series);
  const span = high - low || 1;
  const stepX = CHART_WIDTH / (series.length - 1);
  const yOf = (reading: number) => CHART_HEIGHT - PADDING_Y - ((reading - low) / span) * (CHART_HEIGHT - PADDING_Y * 2);
  const line = series
    .map((reading, index) => `${index ? "L" : "M"}${(index * stepX).toFixed(2)} ${yOf(reading).toFixed(2)}`)
    .join(" ");
  return { low, high, line, area: `${line} L${CHART_WIDTH} ${CHART_HEIGHT} L0 ${CHART_HEIGHT} Z` };
}
