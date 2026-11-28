"use client";

import type { ReactElement } from "react";
import MuiTooltip from "@mui/material/Tooltip";

export type TooltipProps = {
  /** Short plain-text description of the control. */
  content: string;
  /** Which side of the control the tooltip sits on. */
  side?: "top" | "bottom";
  /** One focusable element, such as a button or link. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  className?: string;
};

/** A short description that appears when its control is hovered or focused. MUI Tooltip. */
export function Tooltip({ content, side = "top", children, className }: TooltipProps) {
  return (
    <MuiTooltip title={content} placement={side} arrow describeChild className={className}>
      {children}
    </MuiTooltip>
  );
}
