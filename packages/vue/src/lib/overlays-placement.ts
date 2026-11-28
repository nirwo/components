export type PopoverAlign = "start" | "end";
export type Placement = { top: number; left?: number; right?: number };

const GAP_PX = 8;
/** Must match max-inline-size of .pz-popover__panel. */
const PANEL_MAX_PX = 320;

/**
 * Top-layer elements ignore positioned ancestors, so the panel is placed in page coordinates.
 * Reads layout: call it from an event handler only, never during setup or server rendering.
 */
export function measurePlacement(wrapper: HTMLElement, align: PopoverAlign): Placement {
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

/** A pixel length for a CSS custom property, or "auto" when the edge is not used. */
export const toPlacementLength = (value: number | undefined) => (value === undefined ? "auto" : `${value}px`);
