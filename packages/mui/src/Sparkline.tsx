// Copied from packages/react/src/Sparkline.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";

import { cx } from "./cx";

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 32;
const PADDING_Y = 3;

export type SparklineProps = {
  label: string;
  values: ReadonlyArray<number>;
  format?: (value: number) => string;
  className?: string;
};

/** Small trend line with the latest reading called out. */
export function Sparkline({ label, values, format = String, className }: SparklineProps) {
  const gradientId = useId();
  if (values.length === 0) return null;

  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? VIEW_WIDTH / (values.length - 1) : 0;
  const points = values.map((value, index) => ({
    x: index * stepX,
    y: VIEW_HEIGHT - PADDING_Y - ((value - low) / range) * (VIEW_HEIGHT - PADDING_Y * 2),
  }));
  const line = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
  const last = points[points.length - 1];
  const latest = values[values.length - 1];
  const summary = `${label}: latest ${format(latest)}, low ${format(low)}, high ${format(high)}`;

  return (
    <figure className={cx("pz-spark-chart", className)} style={{ margin: 0 }}>
      <figcaption className="pz-spark-chart__head">
        <span className="pz-label">{label}</span>
        <span className="pz-spark-chart__latest">{format(latest)}</span>
      </figcaption>
      <div className="pz-spark-chart__plot" role="img" aria-label={summary}>
        <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--pz-primary)", stopOpacity: 0.35 }} />
              <stop offset="1" style={{ stopColor: "var(--pz-primary)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <path d={`${line} L${VIEW_WIDTH} ${VIEW_HEIGHT} L0 ${VIEW_HEIGHT} Z`} fill={`url(#${gradientId})`} />
          <path d={line} className="pz-spark-chart__line" />
        </svg>
        <span
          className="pz-spark-chart__dot"
          style={{ insetInlineStart: `${last.x}%`, insetBlockStart: `${(last.y / VIEW_HEIGHT) * 100}%` }}
        />
      </div>
    </figure>
  );
}
