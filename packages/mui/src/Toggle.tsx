import type { InputHTMLAttributes } from "react";
import MuiCheckbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MuiSwitch from "@mui/material/Switch";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & { label: string; sx?: SxProps<Theme> };

const labelSx = { m: 0, gap: "12px", "& > .MuiSwitch-root": { marginInline: 0 }, minHeight: 44, "& .MuiFormControlLabel-label": { font: `500 15px/1.3 ${pz.fontBody}` } };

function split({ checked, defaultChecked, onChange, disabled, name, value, required, ...input }: Omit<ToggleProps, "label" | "sx" | "className" | "style">) {
  return { control: { checked, defaultChecked, onChange, disabled, name, value, required }, input };
}

/** On/off setting that applies immediately. */
export function Switch({ label, className, style, sx, ...rest }: ToggleProps) {
  const { control, input } = split(rest);
  return (
    <FormControlLabel
      className={className}
      style={style}
      sx={[labelSx, ...(Array.isArray(sx) ? sx : [sx])]}
      label={label}
      disabled={control.disabled}
      control={<MuiSwitch {...control} slotProps={{ input: { role: "switch", ...input } }} />}
    />
  );
}

/** A choice that is submitted with a form. */
export function Checkbox({ label, className, style, sx, ...rest }: ToggleProps) {
  const { control, input } = split(rest);
  return (
    <FormControlLabel
      className={className}
      style={style}
      sx={[labelSx, ...(Array.isArray(sx) ? sx : [sx])]}
      label={label}
      disabled={control.disabled}
      control={<MuiCheckbox {...control} slotProps={{ input }} />}
    />
  );
}
