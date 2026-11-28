"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import type { SxProps, Theme } from "@mui/material/styles";

import { OverlayIcon } from "./OverlayParts";
import { mix, pz } from "./theme";

export type BannerProps = {
  /** The announcement, kept to one or two short sentences. */
  children: ReactNode;
  /** One link or button that follows up on the announcement. */
  action?: ReactNode;
  /** Accessible name of the strip as a page region. */
  label?: string;
  /** Set to false for announcements people must not hide. */
  isDismissible?: boolean;
  /** Called after the banner hides itself, e.g. to remember the choice. */
  onDismiss?: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Full-width strip for one announcement that concerns the whole page. */
export function Banner({ children, action, label = "Announcement", isDismissible = true, onDismiss, dismissLabel = "Dismiss announcement", className, sx }: BannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  if (isDismissed) return null;

  return (
    <Box
      component="section"
      aria-label={label}
      className={className}
      sx={[
        {
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0 16px",
          py: "4px",
          paddingInline: "20px 6px",
          borderRadius: pz.radiusControl,
          background: mix(pz.primary, 14, pz.surface),
          color: pz.ink,
          font: `500 15px/1.45 ${pz.fontBody}`,
          "& a": { color: "inherit", fontWeight: 600, textUnderlineOffset: "3px" },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box dir="auto" sx={{ flex: "1 1 24ch", minWidth: 0, py: 1.25, overflowWrap: "anywhere" }}>
        {children}
      </Box>
      {action ? <Box sx={{ display: "flex", alignItems: "center", minHeight: 44, fontWeight: 600 }}>{action}</Box> : null}
      {isDismissible ? (
        <IconButton
          aria-label={dismissLabel}
          onClick={() => {
            setIsDismissed(true);
            onDismiss?.();
          }}
          sx={{ marginInlineStart: "auto", color: "inherit", inlineSize: 44, blockSize: 44, "&:hover": { background: "color-mix(in oklch, currentColor 14%, transparent)" }, "& svg": { inlineSize: 20, blockSize: 20, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" } }}
        >
          <OverlayIcon glyph="close" />
        </IconButton>
      ) : null}
    </Box>
  );
}
