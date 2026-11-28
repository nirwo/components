"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";

import { Button } from "./Button";
import type { ButtonProps } from "./Button";
import { cx } from "./cx";

export type PopoverProps = {
  /** Content of the trigger button. */
  label: ReactNode;
  /** Which edge of the trigger the panel lines up with. It flips when there is no room. */
  align?: "start" | "end";
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  children: ReactNode;
  className?: string;
};

const GAP_PX = 8;
/** Must match max-inline-size of .pz-popover__panel. */
const PANEL_MAX_PX = 320;

type Placement = { top: number; left?: number; right?: number };

/** Top-layer elements ignore positioned ancestors, so the panel is placed in page coordinates. */
function measurePlacement(wrapper: HTMLElement, align: "start" | "end"): Placement {
  const rect = wrapper.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const isRtl = getComputedStyle(wrapper).direction === "rtl";
  const wantsLeftEdge = (align === "start") !== isRtl;
  const fitsFromLeft = rect.left + PANEL_MAX_PX <= viewportWidth;
  const fitsFromRight = rect.right - PANEL_MAX_PX >= 0;
  const usesLeftEdge = wantsLeftEdge ? fitsFromLeft || !fitsFromRight : fitsFromLeft && !fitsFromRight;
  const top = rect.bottom + window.scrollY + GAP_PX;
  if (usesLeftEdge) return { top, left: Math.max(GAP_PX, rect.left) + window.scrollX };
  return { top, right: Math.max(GAP_PX, viewportWidth - rect.right) - window.scrollX };
}

const toLength = (value: number | undefined) => (value === undefined ? "auto" : `${value}px`);

/** Button that opens a small non-modal panel. Escape or a click elsewhere closes it and focus returns. */
export function Popover({ label, align = "start", variant = "quiet", size = "md", children, className }: PopoverProps) {
  const panelId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Runs before the browser toggles the popover, so the panel never paints in the wrong place.
  const place = () => {
    const wrapper = wrapperRef.current;
    const panel = panelRef.current;
    if (!wrapper || !panel) return;
    const placement = measurePlacement(wrapper, align);
    panel.style.setProperty("--pz-popover-top", toLength(placement.top));
    panel.style.setProperty("--pz-popover-left", toLength(placement.left));
    panel.style.setProperty("--pz-popover-right", toLength(placement.right));
  };

  return (
    <span ref={wrapperRef} className={cx("pz-popover", className)}>
      <Button variant={variant} size={size} popoverTarget={panelId} onClick={place}>
        {label}
      </Button>
      <div ref={panelRef} id={panelId} popover="auto" className="pz-popover__panel">
        {children}
      </div>
    </span>
  );
}
