// Copied from packages/react/src/ScrollProgress.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useRef } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { useScrollProgress } from "./motion/useScrollProgress";
import type { ScrollProgressSource } from "./motion/useScrollProgress";

export type ScrollProgressProps = {
  /**
   * What is measured. `"page"` pins the bar to the top of the viewport. `"container"` follows the
   * nearest scrolling ancestor and sticks to its top: render the bar as that container's first child.
   */
  source?: ScrollProgressSource;
  /** Names the bar, e.g. "Reading progress", and makes it a real progressbar. Leave unset for decoration. */
  label?: string;
  /** Thickness in pixels. */
  size?: number;
  className?: string;
};

const DEFAULT_SIZE = 3;

/** Thin bar that fills as the page, or a scrolling container, is read. */
export function ScrollProgress({ source = "page", label, size = DEFAULT_SIZE, className }: ScrollProgressProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isAnnounced = label !== undefined;
  useScrollProgress(ref, { source, isAnnounced });

  const vars = { "--pz-scroll-progress-size": `${size}px` } as CSSProperties;
  const semantics = isAnnounced
    ? ({ role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": 0 } as const)
    : ({ "aria-hidden": true } as const);

  return (
    <div ref={ref} className={cx("pz-scroll-progress", className)} data-source={source} style={vars} {...semantics}>
      <span className="pz-scroll-progress__track">
        <span className="pz-scroll-progress__fill" />
      </span>
    </div>
  );
}
