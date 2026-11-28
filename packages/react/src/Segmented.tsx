"use client";

import { useId, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";

export type SegmentedOption<T extends string> = { value: T; label: string };

export type SegmentedProps<T extends string> = {
  label: string;
  options: ReadonlyArray<SegmentedOption<T>>;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  className?: string;
};

/** Pick one of a few options. Arrow keys move the selection. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  className,
}: SegmentedProps<T>) {
  const name = useId();
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const selected = value ?? inner;
  const index = Math.max(0, options.findIndex((option) => option.value === selected));
  const vars = { "--pz-n": options.length, "--pz-i": index } as CSSProperties;

  const choose = (next: T) => {
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <fieldset className={cx("pz-seg", className)}>
      <legend className="pz-label">{label}</legend>
      <div className="pz-seg__track" style={vars}>
        <span className="pz-seg__thumb" aria-hidden="true" />
        {options.map((option) => (
          <label key={option.value} className="pz-seg__option">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === selected}
              onChange={() => choose(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
