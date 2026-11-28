// Copied from packages/react/src/HealthTile.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef } from "react";

import { cx } from "./cx";
import { useIsOnScreen } from "./motion/useIsOnScreen";
import { isReading, statusForValue } from "./monitoring/status";
import type { MonitorStatus, MonitorThresholds } from "./monitoring/status";
import { areaPath, linePath, scaleTrace } from "./monitoring/trace";
import { StatusGlyph } from "./StatusGlyph";

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 30;
const PADDING_Y = 3;

export type HealthTileProps = {
  /** Service or host name. */
  name: string;
  /** The reading shown large, e.g. 182. `null` when nothing arrived. */
  value: number | null;
  /** e.g. "ms p95". */
  unit?: string;
  format?: (value: number) => string;
  /** Recent readings, oldest first, drawn as a trace under the figure. */
  history?: ReadonlyArray<number>;
  /** Works the status out from the value. Ignored when `status` is passed. */
  thresholds?: MonitorThresholds;
  status?: MonitorStatus;
  /** One line under the figure, e.g. "Error rate 0.4%". */
  note?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** A service at a glance: its state as shape and colour, one figure, and the recent trend. */
export function HealthTile({
  name,
  value,
  unit,
  format = String,
  history,
  thresholds,
  status,
  note,
  headingLevel = 3,
  className,
}: HealthTileProps) {
  const titleId = useId();
  const gradientId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const reading = isReading(value) ? value : null;
  const state = status ?? statusForValue(reading, thresholds);
  const readings = (history ?? []).filter(isReading);
  const Heading = `h${headingLevel}` as const;
  const trace = readings.length > 1 ? scaleTrace(readings, VIEW_WIDTH, VIEW_HEIGHT, PADDING_Y) : null;
  const last = trace?.points[trace.points.length - 1];

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={titleId}
      className={cx("pz-surface pz-tile", className)}
      data-status={state}
      data-paused={isOnScreen ? undefined : ""}
    >
      <div className="pz-tile__head">
        <Heading id={titleId} className="pz-widget__title">
          {name}
        </Heading>
        <StatusGlyph status={state} isLabelShown />
      </div>
      <p className="pz-tile__figure">
        {reading === null ? "—" : format(reading)}
        {unit && reading !== null ? <span className="pz-tile__unit"> {unit}</span> : null}
      </p>
      {note ? <p className="pz-widget__note">{note}</p> : null}
      {trace && last ? (
        <div className="pz-tile__trace" aria-hidden="true">
          <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="pz-tile__stop" style={{ stopOpacity: 0.32 }} />
                <stop offset="1" className="pz-tile__stop" style={{ stopOpacity: 0 }} />
              </linearGradient>
            </defs>
            <path className="pz-tile__area" d={areaPath(trace.points, VIEW_HEIGHT)} fill={`url(#${gradientId})`} />
            <path className="pz-tile__line" d={linePath(trace.points)} />
          </svg>
          <span
            className="pz-tile__dot"
            style={{ insetInlineStart: `${last.x}%`, insetBlockStart: `${(last.y / VIEW_HEIGHT) * 100}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
