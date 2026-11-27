"use client";

import { useId, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";

export type SliderProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Turns the number into the text shown and announced, e.g. `(v) => v + " dB"`. */
  format?: (value: number) => string;
  /** Any CSS background, to replace the filled track (e.g. a hue ramp). */
  track?: string;
  className?: string;
};

export function Slider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  format = String,
  track,
  className,
}: SliderProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;
  const span = max - min || 1;
  const vars = {
    "--pz-fill": `${((current - min) / span) * 100}%`,
    ...(track ? { "--pz-track": track } : {}),
  } as CSSProperties;

  return (
    <div className={cx("pz-slider", className)}>
      <div className="pz-slider__head">
        <label className="pz-label" htmlFor={id}>
          {label}
        </label>
        <output className="pz-slider__value" htmlFor={id}>
          {format(current)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        aria-valuetext={format(current)}
        style={vars}
        onChange={(event) => {
          const next = Number(event.target.value);
          setInner(next);
          onValueChange?.(next);
        }}
      />
    </div>
  );
}
