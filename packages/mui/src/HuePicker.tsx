// Copied from packages/react/src/HuePicker.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { irisFrom } from "./irisFrom";

export type HueOption = {
  label: string;
  /** Hue in degrees (0-360), as `PrismScope` takes it. */
  hue: number;
};

export type HuePickerProps = {
  label: string;
  options: ReadonlyArray<HueOption>;
  /** The hue in use. It may match no option, for example while a slider sets it. */
  value?: number;
  defaultValue?: number;
  /** Set the scope's `hue` here. The new colours open as a circle out of the chosen swatch. */
  onValueChange?: (hue: number) => void;
  className?: string;
};

/** Named hues to recolour a scope with. Arrow keys move the choice. */
export function HuePicker({ label, options, value, defaultValue, onValueChange, className }: HuePickerProps) {
  const name = useId();
  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;

  const choose = (origin: Element, hue: number) =>
    irisFrom(origin, () => {
      setInner(hue);
      onValueChange?.(hue);
    });

  return (
    <fieldset className={cx("pz-hues", className)}>
      <legend className="pz-label">{label}</legend>
      <div className="pz-hues__list">
        {options.map((option) => (
          <label key={option.hue} className="pz-hues__option" style={{ "--pz-swatch": option.hue } as CSSProperties}>
            <input
              type="radio"
              name={name}
              value={option.hue}
              checked={option.hue === selected}
              onChange={(event) => choose(event.currentTarget, option.hue)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
