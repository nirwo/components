// Copied from packages/react/src/Reveal.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";

import { cx } from "./cx";
import { useEnterView } from "./motion/useEnterView";
import { useEntrance } from "./motion/useEntrance";
import { prefersReducedMotion } from "./motion/usePrefersReducedMotion";

/** The scroll-linked entrance has finished by the time the element's top passes mid-viewport. */
const SETTLED_MARGIN = "0px 0px -50% 0px";

type Driver = "none" | "scroll" | "timed";

export type RevealProps = HTMLAttributes<HTMLElement> & {
  /** Element to render. Use `ul`, `section`, `li` and so on to keep the markup meaningful. */
  as?: ElementType;
  /** How the content arrives. `rise` lifts 16px, `blur` clears a soft blur, `scale` grows from 94%. */
  variant?: "rise" | "fade" | "blur" | "scale";
  /** Animate each direct child in turn instead of the wrapper. A number is the gap in milliseconds. */
  stagger?: boolean | number;
  /** Milliseconds to wait before a timed entrance. Ignored where the entrance is linked to scroll. */
  delay?: number;
  /** Reveal once and stay. When false the content leaves again as it scrolls out. */
  once?: boolean;
  children: ReactNode;
};

/** Picks scroll-linked CSS where the browser has it, and a timed entrance otherwise. */
function useDriver(): Driver {
  const [driver, setDriver] = useState<Driver>("none");

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    setDriver(CSS.supports("animation-timeline: view()") ? "scroll" : "timed");
  }, []);

  return driver;
}

/**
 * Content that enters as it scrolls into view. Without script, or with reduced motion, it is
 * simply there. Text nodes are not children: with `stagger`, wrap each piece in an element.
 */
export function Reveal({
  as: Tag = "div",
  variant = "rise",
  stagger = false,
  delay = 0,
  once = true,
  className,
  style,
  children,
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const lastMoverRef = useRef<Element | null>(null);
  const driver = useDriver();
  const entrance = useEntrance(ref, { once, isDisabled: driver !== "timed" });
  const isSettled = useEnterView(lastMoverRef, { rootMargin: SETTLED_MARGIN, isDisabled: driver !== "scroll" || !once });
  const timedState = entrance === "idle" ? undefined : entrance;

  // With stagger each child has its own scroll range, so the last child decides when all are done.
  useLayoutEffect(() => {
    const wrapper = ref.current;
    lastMoverRef.current = stagger === false ? wrapper : (wrapper?.lastElementChild ?? wrapper);
  });

  const vars = {
    ...(delay ? { "--pz-reveal-delay": `${delay}ms` } : {}),
    ...(typeof stagger === "number" ? { "--pz-reveal-stagger": `${stagger}ms` } : {}),
    ...style,
  } as CSSProperties;

  return (
    <Tag
      ref={ref}
      className={cx("pz-reveal", className)}
      data-variant={variant}
      data-stagger={stagger === false ? undefined : ""}
      data-reveal={isSettled ? "done" : timedState}
      style={vars}
      {...rest}
    >
      {children}
    </Tag>
  );
}
