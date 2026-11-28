import { isReading, spanText } from "./monitoring-status";
import { areaPath, linePath, scaleTrace } from "./monitoring-trace";
import type { Trace } from "./monitoring-trace";

import type { TimeSeriesPoint } from "../types/monitoring";

/** The chart's drawing box, in viewBox units. */
export const SERIES_WIDTH = 300;
export const SERIES_HEIGHT = 120;
const PADDING_Y = 6;
const HEADROOM = 1.12;
const BOX = { width: SERIES_WIDTH, height: SERIES_HEIGHT, padding: PADDING_Y };
const HALF_STEP = 0.5;

type Run = { from: number; to: number };

export interface SeriesInput {
  points: ReadonlyArray<TimeSeriesPoint>;
  baseline?: ReadonlyArray<number>;
  limit?: number;
  stepMinutes?: number;
  withUnit: (value: number) => string;
}

export interface BreachRect {
  key: number;
  x: number;
  width: number;
}

export interface SeriesModel {
  points: ReadonlyArray<TimeSeriesPoint>;
  baseline?: ReadonlyArray<number>;
  limit?: number;
  trace: Trace;
  line: string;
  area: string;
  ghostLine: string | null;
  breaches: BreachRect[];
  story: string;
}

function runsAbove(values: ReadonlyArray<number>, limit: number): Run[] {
  const runs: Run[] = [];
  values.forEach((value, index) => {
    if (value <= limit) return;
    const last = runs[runs.length - 1];
    if (last && last.to === index - 1) last.to = index;
    else runs.push({ from: index, to: index });
  });
  return runs;
}

type LimitStory = { limit?: number; breachCount: number; runCount: number; total: number; stepMinutes?: number };

/** The sentence about the limit: never crossed, crossed for so long, or crossed in so many readings. */
function limitSentence(story: LimitStory, withUnit: (value: number) => string): string {
  const { limit, breachCount, runCount, total, stepMinutes } = story;
  if (limit === undefined) return "";
  if (breachCount === 0) return `Stayed under the ${withUnit(limit)} limit.`;
  if (stepMinutes) {
    const stretches = runCount === 1 ? "stretch" : "stretches";
    return `Over the ${withUnit(limit)} limit for ${spanText(breachCount * stepMinutes)}, in ${runCount} ${stretches}.`;
  }
  return `Over the ${withUnit(limit)} limit in ${breachCount} of ${total} readings.`;
}

/** The value range the chart spans: always from zero or below, with headroom above the highest line. */
function domainFor(values: ReadonlyArray<number>, extra: ReadonlyArray<number>) {
  const low = Math.min(0, ...values, ...extra);
  const top = Math.max(...values, ...extra);
  return { low, high: top > low ? low + (top - low) * HEADROOM : low + 1 };
}

function breachRects(runs: ReadonlyArray<Run>, stepX: number): BreachRect[] {
  return runs.map((run) => {
    const x = Math.max(0, (run.from - HALF_STEP) * stepX);
    return { key: run.from, x, width: Math.min(SERIES_WIDTH, (run.to + HALF_STEP) * stepX) - x };
  });
}

/** Everything the chart draws and says, worked out the same way as React. `null` when no reading is usable. */
export function seriesModel(input: SeriesInput): SeriesModel | null {
  const points = input.points.filter((point) => isReading(point.value));
  if (points.length === 0) return null;
  const limit = isReading(input.limit) ? input.limit : undefined;
  const raw = input.baseline;
  const baseline = raw && raw.length === points.length && raw.every(isReading) ? raw : undefined;
  const values = points.map((point) => point.value);
  const domain = domainFor(values, [...(baseline ?? []), limit ?? 0, 0]);
  const trace = scaleTrace(values, BOX, domain);
  const stepX = values.length > 1 ? SERIES_WIDTH / (values.length - 1) : SERIES_WIDTH;
  const runs = limit === undefined ? [] : runsAbove(values, limit);
  const breachCount = runs.reduce((sum, run) => sum + run.to - run.from + 1, 0);
  const peak = points[values.indexOf(Math.max(...values))];
  const breachText = limitSentence(
    { limit, breachCount, runCount: runs.length, total: values.length, stepMinutes: input.stepMinutes },
    input.withUnit,
  );
  return {
    points,
    baseline,
    limit,
    trace,
    line: linePath(trace.points),
    area: areaPath(trace.points, SERIES_HEIGHT),
    ghostLine: baseline ? linePath(scaleTrace(baseline, BOX, domain).points) : null,
    breaches: breachRects(runs, stepX),
    story: `Peaked at ${input.withUnit(peak.value)} at ${peak.label}. ${breachText}`.trim(),
  };
}
