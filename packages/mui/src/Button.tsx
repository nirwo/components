"use client";

import MuiButton from "@mui/material/Button";
import type { ButtonProps as MuiButtonProps } from "@mui/material/Button";

import { mix, pz } from "./theme";

export type ButtonProps = Omit<MuiButtonProps, "variant" | "size" | "color"> & {
  variant?: "primary" | "spark" | "quiet" | "glass" | "danger";
  size?: "md" | "sm";
};

const LOOK = {
  primary: { variant: "contained", color: "primary" },
  spark: { variant: "contained", color: "secondary" },
  danger: { variant: "contained", color: "error" },
  quiet: { variant: "outlined", color: "inherit" },
  glass: { variant: "text", color: "inherit" },
} as const;

const glass = {
  color: pz.ink,
  background: mix(pz.surface, 45),
  backdropFilter: "blur(10px) saturate(1.8)",
  boxShadow: `inset 0 1px 0 oklch(100% 0 0 / 0.5), inset 0 0 0 1px ${mix(pz.lineStrong, 50)}, ${pz.shadowSm}`,
  "&:hover": { background: mix(pz.surface, 65) },
};

/** MUI Button with the kit's five looks. Takes every MUI Button prop as well (`href`, `startIcon`, `sx`). */
export function Button({ variant = "primary", size = "md", sx, ...rest }: ButtonProps) {
  const look = LOOK[variant] ?? LOOK.primary;
  return (
    <MuiButton
      variant={look.variant}
      color={look.color}
      size={size === "sm" ? "small" : "medium"}
      data-variant={variant}
      sx={[variant === "glass" && glass, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    />
  );
}
