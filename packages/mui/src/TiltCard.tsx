// Copied from packages/react/src/TiltCard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";
import { canFollowPointer, clamp } from "./motion/pointerMotion";

const DEFAULT_MAX_TILT_DEG = 7;
const TILT_LIMIT_DEG = 10;
const CENTRE = 0.5;
const FULL_SWING = 2;
const PERCENT = 100;
/** Scrolling anywhere on the page can move the card, so listen on the way down to every scroller. */
const SCROLL_OPTIONS = { capture: true, passive: true };

type Point = { x: number; y: number };

export type TiltCardProps = {
  /** Largest tilt in degrees, reached at the card's edges. Capped at 10. */
  maxTilt?: number;
  children: ReactNode;
  className?: string;
};

/** Writes the tilt and glare position for a pointer at `point`, as shares of the card's box. */
function writeTilt(element: HTMLElement, box: DOMRect, point: Point) {
  const acrossX = clamp((point.x - box.left) / box.width, 0, 1);
  const acrossY = clamp((point.y - box.top) / box.height, 0, 1);
  element.setAttribute("data-tilting", "");
  element.style.setProperty("--pz-tilt-x", String((acrossX - CENTRE) * FULL_SWING));
  element.style.setProperty("--pz-tilt-y", String((acrossY - CENTRE) * FULL_SWING));
  element.style.setProperty("--pz-mx", `${acrossX * PERCENT}%`);
  element.style.setProperty("--pz-my", `${acrossY * PERCENT}%`);
}

function clearTilt(element: HTMLElement) {
  element.removeAttribute("data-tilting");
  element.style.removeProperty("--pz-tilt-x");
  element.style.removeProperty("--pz-tilt-y");
}

/**
 * Tilts `element` toward the pointer until it leaves, and returns the cleanup. The card's box is
 * measured at most once a frame, and again whenever the page scrolls or resizes under a pointer
 * that is holding still, so the tilt never works from where the card used to be.
 */
function followPointer(element: HTMLElement): () => void {
  let box: DOMRect | null = null;
  let point: Point | null = null;
  let frame = 0;
  const draw = () => {
    if (!point) return;
    box ??= element.getBoundingClientRect();
    writeTilt(element, box, point);
  };
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  const remeasure = () => {
    box = null;
    redraw();
  };
  const settle = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", remeasure, SCROLL_OPTIONS);
    window.removeEventListener("resize", remeasure);
    box = null;
    point = null;
    clearTilt(element);
  };
  const tilt = (event: PointerEvent) => {
    if (!canFollowPointer(event.pointerType)) return;
    if (!point) {
      window.addEventListener("scroll", remeasure, SCROLL_OPTIONS);
      window.addEventListener("resize", remeasure);
    }
    point = { x: event.clientX, y: event.clientY };
    redraw();
  };
  return listen(element, tilt, settle);
}

/** Wires the pointer handlers to the element and returns a function that takes them off again. */
function listen(element: HTMLElement, tilt: (event: PointerEvent) => void, settle: () => void): () => void {
  element.addEventListener("pointermove", tilt);
  element.addEventListener("pointerleave", settle);
  element.addEventListener("pointercancel", settle);
  return () => {
    settle();
    element.removeEventListener("pointermove", tilt);
    element.removeEventListener("pointerleave", settle);
    element.removeEventListener("pointercancel", settle);
  };
}

/**
 * A card that tilts toward the pointer in 3D, with a soft glare that follows it and its content
 * lifted slightly off the surface. Mouse and pen only. Keyboard focus inside the card gives a
 * small static lift instead, and reduced motion leaves the card flat.
 */
export function TiltCard({ maxTilt = DEFAULT_MAX_TILT_DEG, children, className }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const vars = { "--pz-tilt-max": `${clamp(maxTilt, 0, TILT_LIMIT_DEG)}deg` } as CSSProperties;

  useEffect(() => {
    const element = ref.current;
    return element ? followPointer(element) : undefined;
  }, []);

  return (
    <div ref={ref} className={cx("pz-tilt", className)} style={vars}>
      <div className="pz-tilt__card">
        <div className="pz-tilt__content">{children}</div>
        <span className="pz-tilt__glare" aria-hidden="true" />
      </div>
    </div>
  );
}
