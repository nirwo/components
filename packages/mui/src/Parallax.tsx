// Copied from packages/react/src/Parallax.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties, HTMLAttributes } from "react";

import { cx } from "./cx";

export type ParallaxProps = HTMLAttributes<HTMLDivElement> & {
  /** Pixels a layer of speed 1 drifts either side of its resting place while the section crosses the viewport. */
  depth?: number;
  /** Cut layers off at the section's edge. Turn off to let them drift over neighbouring content. */
  isClipped?: boolean;
};

export type ParallaxLayerProps = HTMLAttributes<HTMLDivElement> & {
  /**
   * How the layer moves against the page: 0 stays put, positive runs ahead (foreground), negative
   * lags behind (background). Kept between -3 and 3.
   */
  speed: number;
  /** A backdrop: fills the section, is hidden from assistive tech and ignores the pointer. */
  isDecorative?: boolean;
};

const DEFAULT_DEPTH = 32;
const MAX_SPEED = 3;

/** Section whose layers drift at different speeds as it scrolls past, to give a hero or media block depth. */
export function Parallax({ depth = DEFAULT_DEPTH, isClipped = true, className, style, ...rest }: ParallaxProps) {
  const vars = { "--pz-parallax-depth": `${depth}px`, ...style } as CSSProperties;

  return (
    <div className={cx("pz-parallax", className)} data-clipped={isClipped ? "" : undefined} style={vars} {...rest} />
  );
}

/** One layer of a `Parallax`. Movement is decoration: without scroll timelines, or with reduced motion, it rests in place. */
export function ParallaxLayer({ speed, isDecorative = false, className, style, ...rest }: ParallaxLayerProps) {
  const clamped = Math.min(MAX_SPEED, Math.max(-MAX_SPEED, speed));
  const vars = { "--pz-parallax-speed": clamped, ...style } as CSSProperties;

  return (
    <div
      className={cx("pz-parallax__layer", className)}
      data-decorative={isDecorative ? "" : undefined}
      aria-hidden={isDecorative ? true : undefined}
      style={vars}
      {...rest}
    />
  );
}
