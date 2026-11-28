"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import MuiRating from "@mui/material/Rating";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label, srOnly } from "./parts";
import { pz } from "./theme";

const DEFAULT_MAX = 5;

export type RatingProps = {
  label: string;
  /** Number of stars. */
  max?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Show a score, fractions included, instead of asking for one. */
  isReadOnly?: boolean;
  /** Form field name. Generated when omitted. */
  name?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

const valueText = { font: `600 14px/1 ${pz.fontBody}`, fontVariantNumeric: "tabular-nums", color: pz.inkSoft } as const;
const starWord = (count: number) => (count === 1 ? "star" : "stars");

/** A 1 to N star score on MUI Rating. Arrow keys change it; read-only mode displays an existing score. */
export function Rating({ label, max = DEFAULT_MAX, value, defaultValue, onValueChange, isReadOnly = false, name, className, sx }: RatingProps) {
  const [inner, setInner] = useState(defaultValue ?? 0);
  const current = Math.min(max, Math.max(0, value ?? inner));

  if (isReadOnly) {
    return (
      <Box className={className} sx={[{ display: "inline-flex", alignItems: "center", gap: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}>
        <Box component="span" sx={srOnly}>
          {label}: {current} out of {max} stars
        </Box>
        <MuiRating value={current} max={max} precision={0.1} readOnly aria-hidden />
        <Box component="span" aria-hidden sx={valueText}>
          {current}
        </Box>
      </Box>
    );
  }

  return (
    <FormControl component="fieldset" className={className} sx={[{ m: 0, p: 0, border: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Label component="legend" sx={{ p: 0, mb: 1 }}>
        {label}
      </Label>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <MuiRating
          name={name}
          value={current || null}
          max={max}
          size="large"
          getLabelText={(count) => `${count} ${starWord(count)}`}
          onChange={(_event, next) => {
            const score = next ?? 0;
            setInner(score);
            onValueChange?.(score);
          }}
        />
        <Box component="output" sx={valueText}>
          {current > 0 ? `${current} of ${max}` : "Not rated yet"}
        </Box>
      </Box>
    </FormControl>
  );
}
