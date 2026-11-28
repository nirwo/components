"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MuiDrawer from "@mui/material/Drawer";
import type { SxProps, Theme } from "@mui/material/styles";

import { OverlayIcon } from "./OverlayParts";
import { pz } from "./theme";

export type DrawerProps = {
  open: boolean;
  /** Called when the drawer closes: close button, Escape, or a click outside it. */
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Actions pinned to the bottom edge. */
  footer?: ReactNode;
  /** Accessible name of the close button. */
  closeLabel?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Side sheet on MUI Drawer for a task that should keep the page in view behind it. */
export function Drawer({ open, onClose, title, children, footer, closeLabel = "Close", className, sx }: DrawerProps) {
  const titleId = useId();
  return (
    <MuiDrawer
      anchor="right"
      open={open}
      onClose={onClose}
      className={className}
      sx={sx}
      slotProps={{
        paper: {
          role: "dialog",
          "aria-labelledby": titleId,
          sx: { inlineSize: "min(440px, 100vw)", m: { sm: 1.5 }, blockSize: { sm: "calc(100% - 24px)" }, borderRadius: { sm: pz.radiusContainer }, display: "flex", flexDirection: "column" },
        } as object,
      }}
    >
      <Box component="header" sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, p: "16px 12px 12px 24px", borderBottom: `1px solid ${pz.line}` }}>
        <Box component="h2" id={titleId} dir="auto" sx={{ m: 0, font: `700 1.25rem/1.2 ${pz.fontDisplay}`, letterSpacing: "-0.01em" }}>
          {title}
        </Box>
        <IconButton aria-label={closeLabel} onClick={onClose} sx={{ inlineSize: 44, blockSize: 44, "& svg": { inlineSize: 20, blockSize: 20, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" } }}>
          <OverlayIcon glyph="close" />
        </IconButton>
      </Box>
      <Box sx={{ flex: 1, overflowY: "auto", p: 3 }}>{children}</Box>
      {footer ? <Box component="footer" sx={{ display: "flex", justifyContent: "flex-end", gap: 1, p: 2, borderTop: `1px solid ${pz.line}` }}>{footer}</Box> : null}
    </MuiDrawer>
  );
}
