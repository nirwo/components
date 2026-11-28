"use client";

import { useId, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";

import { Label, srOnly } from "./parts";
import { pz } from "./theme";

export type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type" | "size"> & {
  label: string;
  /** Keep the label for screen readers only, when the icon and placeholder make the purpose plain. */
  isLabelHidden?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Keys that focus this field elsewhere in the app, e.g. "/". Shown while the field is empty. */
  shortcut?: ReactNode;
  sx?: SxProps<Theme>;
};

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" } as const;

/** A search box on MUI OutlinedInput, with a clear button once there is something to clear. */
export function SearchField({ label, isLabelHidden = false, value, defaultValue, onValueChange, onChange, shortcut, className, style, sx, id, disabled, ...rest }: SearchFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;

  const update = (next: string) => {
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <FormControl className={className} style={style} sx={sx} fullWidth disabled={disabled}>
      <Label htmlFor={inputId} sx={isLabelHidden ? srOnly : undefined}>
        {label}
      </Label>
      <OutlinedInput
        id={inputId}
        inputRef={inputRef}
        type="search"
        value={current}
        onChange={(event) => {
          onChange?.(event as React.ChangeEvent<HTMLInputElement>);
          update(event.target.value);
        }}
        sx={{ mt: isLabelHidden ? 0 : 1, minHeight: 48, "& input::-webkit-search-cancel-button": { display: "none" } }}
        startAdornment={
          <InputAdornment position="start" sx={{ color: pz.inkSoft }}>
            <Box component="svg" viewBox="0 0 24 24" aria-hidden sx={{ inlineSize: 20, blockSize: 20, ...stroke }}>
              <path d="M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zm4.7-1.8L20 20" />
            </Box>
          </InputAdornment>
        }
        endAdornment={
          current !== "" ? (
            <InputAdornment position="end">
              <IconButton
                aria-label="Clear search"
                size="small"
                onClick={() => {
                  update("");
                  inputRef.current?.focus();
                }}
              >
                <Box component="svg" viewBox="0 0 24 24" aria-hidden sx={{ inlineSize: 16, blockSize: 16, ...stroke }}>
                  <path d="M6 6l12 12M18 6 6 18" />
                </Box>
              </IconButton>
            </InputAdornment>
          ) : shortcut ? (
            <InputAdornment position="end">
              <Box component="kbd" sx={{ px: 0.75, py: 0.25, borderRadius: "6px", border: `1px solid ${pz.line}`, font: `600 12px/1.4 ${pz.fontBody}`, color: pz.inkSoft }}>
                {shortcut}
              </Box>
            </InputAdornment>
          ) : null
        }
        slotProps={{ input: { dir: "auto", enterKeyHint: "search", ...rest } }}
      />
    </FormControl>
  );
}
