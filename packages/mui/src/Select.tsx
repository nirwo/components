"use client";

import { useId } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import NativeSelect from "@mui/material/NativeSelect";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label } from "./parts";

export type SelectOption = { value: string; label: string; isDisabled?: boolean };

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the select invalid. */
  error?: string;
  /** Choices to list. Pass `children` instead for option groups. */
  options?: ReadonlyArray<SelectOption>;
  /** Shown as a first, unselectable choice until the user picks one. */
  placeholder?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
  sx?: SxProps<Theme>;
};

/** Pick one value from a longer list, using the platform's own menu (MUI NativeSelect). */
export function Select({ label, hint, error, options, placeholder, onValueChange, onChange, className, style, sx, id, children, disabled, required, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const note = error ?? hint;
  const noteId = note ? `${selectId}-note` : undefined;
  const isUnset = rest.value === undefined && rest.defaultValue === undefined;

  return (
    <FormControl className={className} style={style} sx={sx} fullWidth error={Boolean(error)} disabled={disabled} required={required}>
      <Label htmlFor={selectId}>{label}</Label>
      <NativeSelect
        input={<OutlinedInput sx={{ mt: 1, minHeight: 48 }} />}
        defaultValue={placeholder && isUnset ? "" : undefined}
        onChange={(event) => {
          onChange?.(event as React.ChangeEvent<HTMLSelectElement>);
          onValueChange?.(event.target.value);
        }}
        inputProps={{ id: selectId, "aria-describedby": noteId, ...rest }}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options?.map((option) => (
          <option key={option.value} value={option.value} disabled={option.isDisabled}>
            {option.label}
          </option>
        ))}
        {children}
      </NativeSelect>
      {note ? <FormHelperText id={noteId}>{note}</FormHelperText> : null}
    </FormControl>
  );
}
