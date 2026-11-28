"use client";

import { useId, useState } from "react";
import Box from "@mui/material/Box";
import MuiSlider from "@mui/material/Slider";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label } from "./parts";
import { pz } from "./theme";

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
  sx?: SxProps<Theme>;
};

/** MUI Slider with the label and the formatted reading above it. */
export function Slider({ label, min = 0, max = 100, step = 1, value, defaultValue, onValueChange, format = String, track, className, sx }: SliderProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;

  return (
    <Box className={className} sx={sx}>
      <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1.5 }}>
        <Label id={id} component="span">
          {label}
        </Label>
        <Box component="output" aria-hidden sx={{ font: `600 14px/1 ${pz.fontBody}`, fontVariantNumeric: "tabular-nums", color: pz.inkSoft }}>
          {format(current)}
        </Box>
      </Box>
      <MuiSlider
        min={min}
        max={max}
        step={step}
        value={current}
        track={track ? false : "normal"}
        aria-labelledby={id}
        getAriaValueText={format}
        onChange={(_event, next) => {
          const number = Array.isArray(next) ? next[0] : next;
          setInner(number);
          onValueChange?.(number);
        }}
        sx={{ mt: 0.5, ...(track ? { "& .MuiSlider-rail": { background: track } } : {}) }}
      />
    </Box>
  );
}
