"use client";

import type { PointerEvent } from "react";

import { Surface } from "./Surface";
import type { SurfaceProps } from "./Surface";
import { mix, pz } from "./theme";

const spotlight = {
  position: "relative",
  overflow: "hidden",
  isolation: "isolate",
  "&::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    zIndex: -1,
    background: `radial-gradient(circle 240px at var(--pz-mx, 50%) var(--pz-my, 50%), ${mix(pz.spark, 55)}, transparent)`,
    opacity: 0,
    transition: "opacity 0.3s",
  },
  "&:hover::after": { opacity: 1 },
} as const;

/** A surface lit by a soft light that follows the pointer. Decorative only. */
export function SpotlightSurface({ onPointerMove, sx, ...rest }: SurfaceProps) {
  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pz-mx", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--pz-my", `${event.clientY - box.top}px`);
    onPointerMove?.(event);
  };
  return <Surface onPointerMove={track} sx={[spotlight, ...(Array.isArray(sx) ? sx : [sx])]} {...rest} />;
}
