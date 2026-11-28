"use client";

import { useId, useState } from "react";
import type { InputHTMLAttributes } from "react";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";

import { cx } from "./cx";
import { Label } from "./parts";
import { pz } from "./theme";

const STRENGTH_STEPS = [1, 2, 3, 4] as const;
const DEFAULT_STRENGTH_LABELS = ["Too easy to guess", "Weak", "Fair", "Good", "Strong"] as const;
const STRENGTH_COLOUR = [pz.danger, pz.danger, pz.warn, pz.ok, pz.ok];

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

export type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Shows the strength meter. Score it yourself; 0 is weakest, 4 strongest. */
  strength?: PasswordStrength;
  /** Five names for the scores 0 to 4, to replace or translate the defaults. */
  strengthLabels?: readonly [string, string, string, string, string];
  sx?: SxProps<Theme>;
};

/** A password box on MUI OutlinedInput with a show/hide toggle and, when scored, a labelled strength meter. */
export function PasswordField({ label, hint, error, strength, strengthLabels = DEFAULT_STRENGTH_LABELS, className, style, sx, id, disabled, required, ...rest }: PasswordFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [isVisible, setIsVisible] = useState(false);
  const note = error ?? hint;
  const hasMeter = strength !== undefined;
  const describedBy = cx(note && `${inputId}-note`, hasMeter && `${inputId}-strength`) || undefined;

  return (
    <FormControl className={className} style={style} sx={sx} fullWidth error={Boolean(error)} disabled={disabled} required={required}>
      <Label htmlFor={inputId}>{label}</Label>
      <OutlinedInput
        id={inputId}
        type={isVisible ? "text" : "password"}
        sx={{ mt: 1, minHeight: 48 }}
        endAdornment={
          <InputAdornment position="end">
            <IconButton aria-pressed={isVisible} aria-label="Show password" onClick={() => setIsVisible((wasVisible) => !wasVisible)}>
              <Box component="svg" viewBox="0 0 24 24" aria-hidden sx={{ inlineSize: 20, blockSize: 20, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" }}>
                <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
                <circle cx="12" cy="12" r="2.75" />
                {isVisible ? <path d="M4 4l16 16" /> : null}
              </Box>
            </IconButton>
          </InputAdornment>
        }
        slotProps={{ input: { dir: "ltr", autoCapitalize: "none", spellCheck: false, "aria-describedby": describedBy, ...rest } }}
      />
      {hasMeter ? (
        <Box component="p" id={`${inputId}-strength`} data-strength={strength} sx={{ display: "flex", alignItems: "center", gap: 1.5, m: "10px 0 0", font: `600 13px/1.3 ${pz.fontBody}` }}>
          <Box component="span" aria-hidden sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px", inlineSize: 120 }}>
            {STRENGTH_STEPS.map((step) => (
              <Box key={step} component="span" sx={{ blockSize: 6, borderRadius: 3, background: step <= strength ? STRENGTH_COLOUR[strength] : pz.sunken }} />
            ))}
          </Box>
          <span aria-live="polite">Strength: {strengthLabels[strength]}</span>
        </Box>
      ) : null}
      {note ? <FormHelperText id={`${inputId}-note`}>{note}</FormHelperText> : null}
    </FormControl>
  );
}
