// Copied from packages/react/src/CompareSlider.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";

const MIN = 0;
const MAX = 100;
const DEFAULT_POSITION = 50;

export type CompareSliderProps = {
  /** Names the slider, e.g. "Compare raw and mastered audio". */
  label: string;
  /** Shown on the start side of the divider. Not interactive: the slider covers it. */
  before: ReactNode;
  /** Shown on the end side of the divider. It also sets the height. */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** How much of the "before" side shows, from 0 to 100. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  className?: string;
};

/** Two versions of the same thing with a divider to drag or move with the arrow keys. */
export function CompareSlider({
  label,
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  value,
  defaultValue = DEFAULT_POSITION,
  onValueChange,
  className,
}: CompareSliderProps) {
  const [inner, setInner] = useState(defaultValue);
  const position = Math.min(MAX, Math.max(MIN, value ?? inner));

  const move = (next: number) => {
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <div className={cx("pz-compare", className)} style={{ "--pz-pos": `${position}%` } as CSSProperties}>
      <div className="pz-compare__after">{after}</div>
      <div className="pz-compare__clip">
        <div className="pz-compare__before">{before}</div>
      </div>
      <span className="pz-compare__tag" data-side="before" aria-hidden="true">
        {beforeLabel}
      </span>
      <span className="pz-compare__tag" data-side="after" aria-hidden="true">
        {afterLabel}
      </span>
      <span className="pz-compare__divider" aria-hidden="true">
        <span className="pz-compare__handle" />
      </span>
      <input
        type="range"
        className="pz-compare__range"
        min={MIN}
        max={MAX}
        value={position}
        aria-label={label}
        aria-valuetext={`${position}% ${beforeLabel}, ${MAX - position}% ${afterLabel}`}
        onChange={(event) => move(Number(event.target.value))}
      />
    </div>
  );
}
