import type { CSSProperties } from "react";

import { cx } from "./cx";

export type ProgressRingProps = {
  /** Accessible name, e.g. "Upload progress". */
  label: string;
  value: number;
  max?: number;
  /** Diameter in pixels. */
  size?: number;
  /** Text for the centre and for assistive tech. Defaults to a whole percentage. */
  format?: (value: number, max: number) => string;
  className?: string;
};

const VIEW_BOX = 100;
const CENTRE = VIEW_BOX / 2;
const STROKE = 10;
const RADIUS = CENTRE - STROKE / 2;
/** The arc is normalised to this length so the dash maths is a plain percentage. */
const PATH_LENGTH = 100;
const DEFAULT_SIZE = 96;

const formatPercent = (value: number, max: number) => `${Math.round((value / max) * PATH_LENGTH)}%`;

/** Circular progress for work with a known amount, such as an upload or an export. */
export function ProgressRing({
  label,
  value,
  max = 100,
  size = DEFAULT_SIZE,
  format = formatPercent,
  className,
}: ProgressRingProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const filled = (clamped / safeMax) * PATH_LENGTH;
  const text = format(clamped, safeMax);
  const circle = { cx: CENTRE, cy: CENTRE, r: RADIUS, pathLength: PATH_LENGTH };

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={text}
      className={cx("pz-ring", className)}
      style={{ "--pz-size": `${size}px` } as CSSProperties}
    >
      <svg className="pz-ring__svg" viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`} aria-hidden="true" focusable="false">
        <circle className="pz-ring__track" {...circle} />
        <circle className="pz-ring__fill" {...circle} strokeDasharray={`${filled} ${PATH_LENGTH}`} />
      </svg>
      <span className="pz-ring__value" aria-hidden="true">
        {text}
      </span>
    </div>
  );
}
