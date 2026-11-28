"use client";

import { useId, useState } from "react";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label } from "./parts";
import { pz } from "./theme";

export type NumberStepperProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Form field name. */
  name?: string;
  isDisabled?: boolean;
  className?: string;
  sx?: SxProps<Theme>;
};

function countDecimals(step: number): number {
  return String(step).split(".")[1]?.length ?? 0;
}

/** Clamps to the range and trims floating-point noise to the precision of `step`. */
function tidy(raw: number, { min, max, step }: { min: number; max: number; step: number }): number {
  const clamped = Math.min(max, Math.max(min, raw));
  return Number(clamped.toFixed(countDecimals(step)));
}

function Glyph({ isPlus }: { isPlus?: boolean }) {
  return (
    <Box component="svg" viewBox="0 0 16 16" aria-hidden sx={{ inlineSize: 16, blockSize: 16, stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round" }}>
      <path d={isPlus ? "M3 8h10M8 3v10" : "M3 8h10"} />
    </Box>
  );
}

const sideButton = { inlineSize: 48, blockSize: 48, borderRadius: pz.radiusControl, background: pz.sunken, color: pz.ink } as const;

/** A small number, adjustable by typing, arrow keys, or MUI icon buttons for minus and plus. */
export function NumberStepper({ label, min = 0, max = Number.MAX_SAFE_INTEGER, step = 1, value, defaultValue, onValueChange, hint, error, name, isDisabled = false, className, sx }: NumberStepperProps) {
  const id = useId();
  const range = { min, max, step };
  const [inner, setInner] = useState(() => tidy(defaultValue ?? min, range));
  /** What the user is mid-way through typing; null when the box mirrors the committed value. */
  const [draft, setDraft] = useState<string | null>(null);
  const current = value ?? inner;
  const note = error ?? hint;
  const noteId = note ? `${id}-note` : undefined;

  const commit = (raw: number) => {
    const next = tidy(raw, range);
    setInner(next);
    setDraft(null);
    if (next !== current) onValueChange?.(next);
  };

  const onType = (text: string) => {
    const typed = Number(text);
    const isUsable = text.trim() !== "" && Number.isFinite(typed) && typed >= min && typed <= max;
    if (!isUsable) return setDraft(text);
    commit(typed);
  };

  return (
    <FormControl className={className} sx={sx} error={Boolean(error)} disabled={isDisabled}>
      <Label htmlFor={id}>{label}</Label>
      <Box sx={{ display: "flex", gap: 1, mt: 1, alignItems: "center" }}>
        <IconButton aria-label={`Decrease ${label}`} disabled={isDisabled || current <= min} onClick={() => commit(current - step)} sx={sideButton}>
          <Glyph />
        </IconButton>
        <OutlinedInput
          id={id}
          type="number"
          name={name}
          value={draft ?? current}
          onChange={(event) => onType(event.target.value)}
          onBlur={() => setDraft(null)}
          sx={{ inlineSize: 96, minHeight: 48, "& input": { textAlign: "center", fontWeight: 600, fontVariantNumeric: "tabular-nums", MozAppearance: "textfield" }, "& input::-webkit-inner-spin-button": { display: "none" } }}
          slotProps={{
            input: {
              inputMode: countDecimals(step) > 0 ? "decimal" : "numeric",
              min,
              max: max === Number.MAX_SAFE_INTEGER ? undefined : max,
              step,
              "aria-describedby": noteId,
            },
          }}
        />
        <IconButton aria-label={`Increase ${label}`} disabled={isDisabled || current >= max} onClick={() => commit(current + step)} sx={sideButton}>
          <Glyph isPlus />
        </IconButton>
      </Box>
      {note ? <FormHelperText id={noteId}>{note}</FormHelperText> : null}
    </FormControl>
  );
}
