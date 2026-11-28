// Copied from packages/react/src/BeamBorder.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";
import { useIsOnScreen } from "./motion/useIsOnScreen";

const DEFAULT_DURATION_S = 6;

export type BeamBorderProps = {
  /** Runs the bead of light. Off, the frame is a plain line. Use it to mark the one live thing. */
  isActive?: boolean;
  /** Seconds for one lap of the border. */
  duration?: number;
  children: ReactNode;
  className?: string;
};

/**
 * A card frame with a bead of spark light travelling around its border, for the one item that is
 * live or selected. The frame follows the card's corner radius: set `border-radius` (or
 * `--pz-beam-radius`) on it. The lap stops while off-screen, while the tab is hidden, and under
 * reduced motion, where the lit edge simply stays put.
 */
export function BeamBorder({ isActive = true, duration = DEFAULT_DURATION_S, children, className }: BeamBorderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const vars = { "--pz-beam-duration": `${duration}s` } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx("pz-beam", className)}
      data-active={isActive ? "" : undefined}
      data-paused={isOnScreen ? undefined : ""}
      style={vars}
    >
      <span className="pz-beam__glow" aria-hidden="true" />
      <div className="pz-beam__body">{children}</div>
      <span className="pz-beam__ring" aria-hidden="true" />
    </div>
  );
}
