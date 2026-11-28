"use client";

import { useId, useState } from "react";
import type { TextareaHTMLAttributes } from "react";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label, srOnly } from "./parts";
import { pz } from "./theme";

/** Screen readers hear the remaining count only once it drops to this many characters. */
const ANNOUNCE_REMAINING_FROM = 20;
const DEFAULT_ROWS = 4;

export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue"> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the textarea invalid. */
  error?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  sx?: SxProps<Theme>;
};

/** Longer free text on a multiline MUI OutlinedInput, with a live character count when `maxLength` is set. */
export function Textarea({ label, hint, error, value, defaultValue, onValueChange, onChange, maxLength, rows = DEFAULT_ROWS, className, style, sx, id, disabled, required, ...rest }: TextareaProps) {
  const autoId = useId();
  const areaId = id ?? autoId;
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const note = error ?? hint;
  const noteId = note ? `${areaId}-note` : undefined;
  const hasCount = maxLength !== undefined;
  const remaining = hasCount ? maxLength - current.length : 0;
  const shouldAnnounce = hasCount && remaining <= ANNOUNCE_REMAINING_FROM;

  return (
    <FormControl className={className} style={style} sx={sx} fullWidth error={Boolean(error)} disabled={disabled} required={required}>
      <Label htmlFor={areaId}>{label}</Label>
      <OutlinedInput
        id={areaId}
        multiline
        minRows={rows}
        value={current}
        onChange={(event) => {
          setInner(event.target.value);
          onChange?.(event as React.ChangeEvent<HTMLTextAreaElement>);
          onValueChange?.(event.target.value);
        }}
        sx={{ mt: 1, alignItems: "flex-start" }}
        slotProps={{ input: { dir: "auto", maxLength, "aria-describedby": noteId, ...rest } as object }}
      />
      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
        {note ? <FormHelperText id={noteId}>{note}</FormHelperText> : <span />}
        {hasCount ? (
          <Box component="p" sx={{ m: "6px 0 0", fontSize: 13, fontVariantNumeric: "tabular-nums", color: remaining <= 0 ? pz.danger : pz.inkSoft, fontWeight: remaining <= 0 ? 600 : 400 }}>
            <span aria-hidden="true">
              {current.length} / {maxLength}
            </span>
            <Box component="span" sx={srOnly} aria-live="polite">
              {shouldAnnounce ? `${remaining} characters left` : ""}
            </Box>
          </Box>
        ) : null}
      </Box>
    </FormControl>
  );
}
