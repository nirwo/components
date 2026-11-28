// Copied from packages/react/src/DonutChart.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties } from "react";

import { cx } from "./cx";

const MAX_SEGMENTS = 5;
const VIEW_SIZE = 100;
const RADIUS = 40;
const PATH_LENGTH = 100;
const GAP = 1.5;
const MIN_ARC = 0.5;
const PERCENT = 100;

export type DonutSegment = { label: string; value: number };

export type DonutChartProps = {
  /** Names the chart, e.g. "Listens by app". */
  label: string;
  /** Two to five segments. Any beyond the fifth are added together into one "other" segment. */
  segments: ReadonlyArray<DonutSegment>;
  /** Short caption under the total in the centre. */
  totalLabel?: string;
  format?: (value: number) => string;
  otherLabel?: string;
  emptyMessage?: string;
  className?: string;
};

type Arc = DonutSegment & { index: number; share: number; start: number };

function foldSegments(segments: ReadonlyArray<DonutSegment>, otherLabel: string): DonutSegment[] {
  const positive = segments.filter((segment) => segment.value > 0);
  if (positive.length <= MAX_SEGMENTS) return positive;
  const kept = positive.slice(0, MAX_SEGMENTS - 1);
  const rest = positive.slice(MAX_SEGMENTS - 1).reduce((sum, segment) => sum + segment.value, 0);
  return [...kept, { label: otherLabel, value: rest }];
}

function toArcs(segments: ReadonlyArray<DonutSegment>, total: number): Arc[] {
  let start = 0;
  return segments.map((segment, index) => {
    const share = (segment.value / total) * PATH_LENGTH;
    const arc = { ...segment, index, share, start };
    start += share;
    return arc;
  });
}

/** Parts of a whole as a ring, with the total in the centre and every value written in the legend. */
export function DonutChart({
  label,
  segments,
  totalLabel = "Total",
  format = String,
  otherLabel = "Other",
  emptyMessage = "No data yet.",
  className,
}: DonutChartProps) {
  const folded = foldSegments(segments, otherLabel);
  const total = folded.reduce((sum, segment) => sum + segment.value, 0);
  const arcs = total > 0 ? toArcs(folded, total) : [];
  const gap = arcs.length > 1 ? GAP : 0;

  return (
    <figure className={cx("pz-donut", className)}>
      <figcaption className="pz-label">{label}</figcaption>
      {arcs.length === 0 ? <p className="pz-hint">{emptyMessage}</p> : null}
      {arcs.length > 0 ? (
        <div className="pz-donut__body">
          <div className="pz-donut__ring">
            <svg className="pz-donut__svg" viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`} aria-hidden="true">
              {arcs.map((arc) => {
                const length = Math.max(MIN_ARC, arc.share - gap);
                return (
                  <circle
                    key={arc.label}
                    className="pz-donut__arc"
                    cx={VIEW_SIZE / 2}
                    cy={VIEW_SIZE / 2}
                    r={RADIUS}
                    pathLength={PATH_LENGTH}
                    strokeDasharray={`${length} ${PATH_LENGTH - length}`}
                    strokeDashoffset={-(arc.start + gap / 2)}
                    style={{ "--pz-i": arc.index } as CSSProperties}
                  />
                );
              })}
            </svg>
            <p className="pz-donut__centre">
              <span className="pz-donut__total">{format(total)}</span>
              <span className="pz-donut__total-label">{totalLabel}</span>
            </p>
          </div>
          <ul className="pz-donut__legend">
            {arcs.map((arc) => (
              <li key={arc.label} className="pz-donut__item">
                <span className="pz-donut__swatch" style={{ "--pz-i": arc.index } as CSSProperties} aria-hidden="true" />
                <span className="pz-donut__name">{arc.label}</span>
                <span className="pz-donut__value">{format(arc.value)}</span>
                <span className="pz-donut__share">{Math.round((arc.value / total) * PERCENT)}%</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </figure>
  );
}
