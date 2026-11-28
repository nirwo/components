"use client";

import type { PointerEvent } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";
import type { SurfaceProps } from "./Surface";

/** A surface lit by a soft light that follows the pointer. Decorative only. */
export function SpotlightSurface({ className, onPointerMove, ...rest }: SurfaceProps) {
  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pz-mx", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--pz-my", `${event.clientY - box.top}px`);
    onPointerMove?.(event);
  };

  return <Surface className={cx("pz-spotlight", className)} onPointerMove={track} {...rest} />;
}
