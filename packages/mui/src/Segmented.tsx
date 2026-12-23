"use client";

import { useState } from "react";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label } from "./parts";
import { pz } from "./theme";

export type SegmentedOption<T extends string> = { value: T; label: string };

export type SegmentedProps<T extends string> = {
  label: string;
  options: ReadonlyArray<SegmentedOption<T>>;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  className?: string;
  sx?: SxProps<Theme>;
};

const hiddenRadio = { position: "absolute", inset: 0, m: 0, p: 0, opacity: 0, borderRadius: "9px" } as const;

/** Pick one of a few options: an MUI RadioGroup drawn as a track, so arrow keys move the selection. */
export function Segmented<T extends string>({ label, options, value, defaultValue, onValueChange, className, sx }: SegmentedProps<T>) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const selected = value ?? inner;

  return (
    <FormControl component="fieldset" className={className} sx={[{ minWidth: 0, m: 0, p: 0, border: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Label component="legend" sx={{ p: 0, mb: 1 }}>
        {label}
      </Label>
      <RadioGroup
        row
        value={selected ?? ""}
        onChange={(event) => {
          const next = event.target.value as T;
          setInner(next);
          onValueChange?.(next);
        }}
        sx={{
          display: "grid",
          gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
          p: "3px",
          borderRadius: pz.radiusControl,
          background: pz.sunken,
          boxShadow: `inset 0 0 0 1px ${pz.line}`,
        }}
      >
        {options.map((option) => {
          const isOn = option.value === selected;
          return (
            <FormControlLabel
              key={option.value}
              value={option.value}
              label={option.label}
              control={<Radio sx={hiddenRadio} />}
              sx={{
                position: "relative",
                m: 0,
                minHeight: 40,
                px: 1,
                justifyContent: "center",
                borderRadius: "9px",
                background: isOn ? pz.raised : "transparent",
                boxShadow: isOn ? `0 0 0 1px ${pz.line}, ${pz.shadowSm}` : "none",
                transition: "background 0.2s, color 0.15s",
                "& .MuiFormControlLabel-label": { font: `600 14px/1 ${pz.fontBody}`, color: isOn ? pz.ink : pz.inkSoft },
                "&:has(.Mui-focusVisible)": { outline: `2px solid ${pz.focus}`, outlineOffset: 2 },
              }}
            />
          );
        })}
      </RadioGroup>
    </FormControl>
  );
}
