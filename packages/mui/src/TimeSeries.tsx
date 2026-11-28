// Copied from packages/react/src/TimeSeries.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

import { cx } from "./cx";
import { isReading, spanText } from "./monitoring/status";
import { areaPath, linePath, scaleTrace } from "./monitoring/trace";

const VIEW_WIDTH = 300;
const VIEW_HEIGHT = 120;
const PADDING_Y = 6;
const HEADROOM = 1.12;

export type TimeSeriesPoint = {
  /** Axis and readout label, e.g. "14:05". */
  label: string;
  value: number;
};

export type TimeSeriesProps = {
  title: string;
  /** Readings, oldest first. */
  points: ReadonlyArray<TimeSeriesPoint>;
  /** Readings for the same moments in an earlier period, drawn faint and dashed for comparison. */
  baseline?: ReadonlyArray<number>;
  /** e.g. "last week". Names the baseline in the readout and the legend. */
  baselineLabel?: string;
  /** A limit drawn across the chart. Stretches above it are shaded and counted in the summary. */
  limit?: number;
  limitLabel?: string;
  unit?: string;
  format?: (value: number) => string;
  /** Minutes between readings. With it, the summary says how long the limit was crossed. */
  stepMinutes?: number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

type Run = { from: number; to: number };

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
function limitSentence({ limit, breachCount, runCount, total, stepMinutes }: LimitStory, withUnit: (value: number) => string) {
  if (limit === undefined) return "";
  if (breachCount === 0) return `Stayed under the ${withUnit(limit)} limit.`;
  if (stepMinutes) {
    const stretches = runCount === 1 ? "stretch" : "stretches";
    return `Over the ${withUnit(limit)} limit for ${spanText(breachCount * stepMinutes)}, in ${runCount} ${stretches}.`;
  }
  return `Over the ${withUnit(limit)} limit in ${breachCount} of ${total} readings.`;
}

/**
 * A line over time with an optional limit and an earlier period behind it. It draws itself in,
 * shades the stretches over the limit, and writes the story in one line: the peak and how long
 * the limit was crossed. Point or use the arrow keys to read any moment.
 */
export function TimeSeries({
  title,
  points: rawPoints,
  baseline: rawBaseline,
  baselineLabel = "earlier",
  limit: rawLimit,
  limitLabel = "Limit",
  unit = "",
  format = String,
  stepMinutes,
  headingLevel = 3,
  className,
}: TimeSeriesProps) {
  const titleId = useId();
  const gradientId = useId();
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const [isKeyboard, setIsKeyboard] = useState(false);
  const points = rawPoints.filter((point) => isReading(point.value));
  const limit = isReading(rawLimit) ? rawLimit : undefined;
  const baseline =
    rawBaseline && rawBaseline.length === points.length && rawBaseline.every(isReading) ? rawBaseline : undefined;
  const Heading = `h${headingLevel}` as const;

  if (points.length === 0) return null;

  const values = points.map((point) => point.value);
  const extra = [...(baseline ?? []), limit ?? 0, 0];
  const low = Math.min(0, ...values, ...extra);
  const top = Math.max(...values, ...extra);
  const domain = { low, high: top > low ? low + (top - low) * HEADROOM : low + 1 };
  const trace = scaleTrace(values, VIEW_WIDTH, VIEW_HEIGHT, PADDING_Y, domain);
  const ghost = baseline ? scaleTrace(baseline, VIEW_WIDTH, VIEW_HEIGHT, PADDING_Y, domain) : null;
  const stepX = values.length > 1 ? VIEW_WIDTH / (values.length - 1) : VIEW_WIDTH;
  const runs = limit === undefined ? [] : runsAbove(values, limit);
  const breachCount = runs.reduce((sum, run) => sum + run.to - run.from + 1, 0);

  const peakIndex = values.indexOf(Math.max(...values));
  const peak = points[peakIndex];
  const latest = points[points.length - 1];
  const withUnit = (value: number) => `${format(value)}${unit ? ` ${unit}` : ""}`;
  const breachText = limitSentence(
    { limit, breachCount, runCount: runs.length, total: values.length, stepMinutes },
    withUnit,
  );
  const story = `Peaked at ${withUnit(peak.value)} at ${peak.label}. ${breachText}`.trim();

  const shown = focusIndex === null ? null : points[focusIndex];
  const shownPoint = focusIndex === null ? null : trace.points[focusIndex];

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / (box.width || 1);
    setIsKeyboard(false);
    setFocusIndex(Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1)))));
  };
  const step = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (event.key === "Home") setFocusIndex(0);
    else if (event.key === "End") setFocusIndex(points.length - 1);
    else if (event.key in moves) {
      const start = focusIndex ?? points.length - 1;
      setFocusIndex(Math.min(points.length - 1, Math.max(0, start + moves[event.key])));
    } else return;
    setIsKeyboard(true);
    event.preventDefault();
  };
  const middle = points[Math.floor((points.length - 1) / 2)];

  return (
    <figure role="group" aria-labelledby={titleId} className={cx("pz-surface pz-series", className)}>
      <div className="pz-series__head">
        <div>
          <Heading id={titleId} className="pz-widget__title">
            {title}
          </Heading>
          <p className="pz-series__story">{story}</p>
        </div>
        <div className="pz-series__now">
          <span className="pz-series__now-value">{withUnit(latest.value)}</span>
          <span className="pz-widget__note">at {latest.label}</span>
        </div>
      </div>

      <div
        className="pz-series__plot"
        tabIndex={0}
        role="img"
        aria-label={`${title}. ${story} Latest ${withUnit(latest.value)} at ${latest.label}. Use the arrow keys to read each point.`}
        onPointerMove={pick}
        onPointerLeave={() => setFocusIndex(null)}
        onKeyDown={step}
        onBlur={() => setFocusIndex(null)}
      >
        <svg className="pz-series__svg" viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--pz-primary)", stopOpacity: 0.3 }} />
              <stop offset="1" style={{ stopColor: "var(--pz-primary)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {runs.map((run) => (
            <rect
              key={run.from}
              className="pz-series__breach"
              x={Math.max(0, (run.from - 0.5) * stepX)}
              width={Math.min(VIEW_WIDTH, (run.to + 0.5) * stepX) - Math.max(0, (run.from - 0.5) * stepX)}
              y={0}
              height={VIEW_HEIGHT}
            />
          ))}
          {ghost ? <path className="pz-series__ghost" d={linePath(ghost.points)} /> : null}
          <g className="pz-series__ink">
            <path d={areaPath(trace.points, VIEW_HEIGHT)} fill={`url(#${gradientId})`} />
            <path className="pz-series__line" d={linePath(trace.points)} />
          </g>
          {limit !== undefined ? (
            <line className="pz-series__limit" x1={0} x2={VIEW_WIDTH} y1={trace.toY(limit)} y2={trace.toY(limit)} />
          ) : null}
          {shownPoint ? <line className="pz-series__cursor" x1={shownPoint.x} x2={shownPoint.x} y1={0} y2={VIEW_HEIGHT} /> : null}
        </svg>
        {limit !== undefined ? (
          <span className="pz-series__limit-label" style={{ insetBlockStart: `${(trace.toY(limit) / VIEW_HEIGHT) * 100}%` }}>
            {limitLabel} {withUnit(limit)}
          </span>
        ) : null}
        <span
          className="pz-series__dot"
          data-over={limit !== undefined && latest.value > limit ? "" : undefined}
          style={{
            insetInlineStart: `${(trace.points[trace.points.length - 1].x / VIEW_WIDTH) * 100}%`,
            insetBlockStart: `${(trace.points[trace.points.length - 1].y / VIEW_HEIGHT) * 100}%`,
          }}
        />
        {shown && shownPoint && focusIndex !== null ? (
          <span
            className="pz-series__tip"
            data-side={shownPoint.x > VIEW_WIDTH / 2 ? "start" : "end"}
            style={{ insetInlineStart: `${(shownPoint.x / VIEW_WIDTH) * 100}%` }}
          >
            <strong>{withUnit(shown.value)}</strong> at {shown.label}
            {ghost && baseline ? (
              <span>
                {" "}
                · {baselineLabel} {withUnit(baseline[focusIndex])}
              </span>
            ) : null}
          </span>
        ) : null}
      </div>

      <div className="pz-series__axis" aria-hidden="true">
        <span>{points[0].label}</span>
        <span>{middle.label}</span>
        <span>{latest.label}</span>
      </div>
      {ghost || runs.length ? (
        <ul className="pz-series__legend">
          <li data-key="now">Now</li>
          {ghost ? <li data-key="ghost">{baselineLabel}</li> : null}
          {runs.length ? <li data-key="breach">Over the limit</li> : null}
        </ul>
      ) : null}
      <p className="pz-sr" aria-live="polite">
        {isKeyboard && shown ? `${withUnit(shown.value)} at ${shown.label}` : ""}
      </p>
    </figure>
  );
}
