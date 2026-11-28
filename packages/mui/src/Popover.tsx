"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import MuiPopover from "@mui/material/Popover";
import type { SxProps, Theme } from "@mui/material/styles";

import { Button } from "./Button";
import type { ButtonProps } from "./Button";

export type PopoverProps = {
  /** Content of the trigger button. */
  label: ReactNode;
  /** Which edge of the trigger the panel lines up with. MUI keeps it inside the viewport. */
  align?: "start" | "end";
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  children: ReactNode;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Button that opens a small non-modal panel. Escape or a click elsewhere closes it and focus returns. */
export function Popover({ label, align = "start", variant = "quiet", size = "md", children, className, sx }: PopoverProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const horizontal = align === "start" ? "left" : "right";

  return (
    <Box component="span" className={className} sx={[{ display: "inline-block" }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Button variant={variant} size={size} aria-expanded={Boolean(anchor)} onClick={(event) => setAnchor(event.currentTarget)}>
        {label}
      </Button>
      <MuiPopover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal }}
        transformOrigin={{ vertical: "top", horizontal }}
        slotProps={{ paper: { sx: { mt: 1, p: 2, maxInlineSize: 320 } } }}
      >
        {children}
      </MuiPopover>
    </Box>
  );
}
