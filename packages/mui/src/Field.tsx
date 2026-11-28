import { useId } from "react";
import type { InputHTMLAttributes } from "react";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label } from "./parts";

export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  sx?: SxProps<Theme>;
};

/** Labelled text input: MUI OutlinedInput with the label above it and a hint or error below. */
export function Field({ label, hint, error, className, id, sx, style, disabled, required, ...rest }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const note = error ?? hint;
  const noteId = note ? `${inputId}-note` : undefined;

  return (
    <FormControl className={className} style={style} sx={sx} fullWidth error={Boolean(error)} disabled={disabled} required={required}>
      <Label htmlFor={inputId}>{label}</Label>
      <OutlinedInput
        id={inputId}
        sx={{ mt: 1, minHeight: 48 }}
        slotProps={{ input: { "aria-describedby": noteId, ...rest } }}
      />
      {note ? <FormHelperText id={noteId}>{note}</FormHelperText> : null}
    </FormControl>
  );
}
