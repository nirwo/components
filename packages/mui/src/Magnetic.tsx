// Copied from packages/react/src/Magnetic.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";
import { canFollowPointer, clamp } from "./motion/pointerMotion";

const DEFAULT_STRENGTH = 0.35;
const DEFAULT_RADIUS_PX = 80;
const MAX_STRENGTH = 0.6;
const MAX_SHIFT_PX = 16;

export type MagneticProps = {
  /** Share of the pointer's offset the control travels, from 0 to 0.6. */
  strength?: number;
  /** How far outside the control, in px, the pull begins. */
  radius?: number;
  /** One control, such as a button or link. */
  children: ReactNode;
  className?: string;
};

type Pull = { x: number; y: number };
type Reach = { strength: number; radius: number };

/** Works out the lean for a pointer position, or null when the pointer is out of reach. */
function pullToward(box: DOMRect, pointer: Pull, options: Reach) {
  const offsetX = pointer.x - (box.left + box.width / 2);
  const offsetY = pointer.y - (box.top + box.height / 2);
  const reach = Math.max(box.width, box.height) / 2 + options.radius;
  const nearness = 1 - Math.hypot(offsetX, offsetY) / reach;
  if (nearness <= 0) return null;
  const share = clamp(options.strength, 0, MAX_STRENGTH) * nearness;
  return {
    x: clamp(offsetX * share, -MAX_SHIFT_PX, MAX_SHIFT_PX),
    y: clamp(offsetY * share, -MAX_SHIFT_PX, MAX_SHIFT_PX),
  };
}

function release(element: HTMLElement) {
  element.removeAttribute("data-pulled");
  element.style.removeProperty("--pz-pull-x");
  element.style.removeProperty("--pz-pull-y");
}

/** Follows the pointer across the window and leans the element toward it. Returns the cleanup. */
function attachMagnet(element: HTMLElement, options: Reach) {
  let box: DOMRect | null = null;
  let frame = 0;
  const forgetBox = () => {
    box = null;
  };
  const letGo = () => release(element);
  const follow = (event: PointerEvent) => {
    if (!canFollowPointer(event.pointerType)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      box ??= element.getBoundingClientRect();
      const pull = pullToward(box, { x: event.clientX, y: event.clientY }, options);
      if (!pull) return letGo();
      element.setAttribute("data-pulled", "");
      element.style.setProperty("--pz-pull-x", `${pull.x}px`);
      element.style.setProperty("--pz-pull-y", `${pull.y}px`);
    });
  };

  window.addEventListener("pointermove", follow, { passive: true });
  window.addEventListener("scroll", forgetBox, { passive: true, capture: true });
  window.addEventListener("resize", forgetBox, { passive: true });
  document.documentElement.addEventListener("pointerleave", letGo);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("scroll", forgetBox, { capture: true });
    window.removeEventListener("resize", forgetBox);
    document.documentElement.removeEventListener("pointerleave", letGo);
    letGo();
  };
}

/**
 * Wraps one control so it leans toward a nearby pointer and springs back when the pointer leaves.
 * Mouse and pen only: touch, keyboard and reduced motion get the control exactly as it is. The
 * control only ever moves toward the pointer, by a share of the distance, so it cannot slip out
 * from under it.
 */
export function Magnetic({ strength = DEFAULT_STRENGTH, radius = DEFAULT_RADIUS_PX, children, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return attachMagnet(ref.current, { strength, radius });
  }, [strength, radius]);

  return (
    <span ref={ref} className={cx("pz-magnetic", className)}>
      <span className="pz-magnetic__pull">{children}</span>
    </span>
  );
}
