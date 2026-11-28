// Copied from packages/react/src/Marquee.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";

export type MarqueeProps = {
  /** Seconds for one full loop. */
  duration?: number;
  gap?: number;
  /** Non-interactive content only: it is rendered twice to make the loop seamless. */
  children: ReactNode;
  className?: string;
};

/** Endless horizontal strip. Pauses on hover and becomes a plain scroll row with reduced motion. */
export function Marquee({ duration = 30, gap = 12, children, className }: MarqueeProps) {
  const vars = { "--pz-duration": `${duration}s`, "--pz-gap": `${gap}px` } as CSSProperties;

  return (
    <div className={cx("pz-marquee", className)} style={vars}>
      <div className="pz-marquee__track">
        <div className="pz-marquee__group">{children}</div>
        <div className="pz-marquee__group" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
