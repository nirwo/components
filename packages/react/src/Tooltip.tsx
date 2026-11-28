"use client";

import { cloneElement, useEffect, useId, useState } from "react";
import type { FocusEvent, ReactElement } from "react";

import { cx } from "./cx";

export type TooltipProps = {
  /** Short plain-text description of the control. */
  content: string;
  /** Which side of the control the tooltip sits on. */
  side?: "top" | "bottom";
  /** One focusable element, such as a button or link. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  className?: string;
};

/** A short description that appears when its control is hovered or focused. Escape hides it. */
export function Tooltip({ content, side = "top", children, className }: TooltipProps) {
  const bubbleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const describedBy = cx(children.props["aria-describedby"], bubbleId);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const onFocus = (event: FocusEvent<HTMLSpanElement>) => {
    if (event.target.matches(":focus-visible")) setIsOpen(true);
  };

  return (
    <span
      className={cx("pz-tip", className)}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={onFocus}
      onBlur={() => setIsOpen(false)}
    >
      {cloneElement(children, { "aria-describedby": describedBy })}
      <span
        id={bubbleId}
        role="tooltip"
        className="pz-tip__bubble"
        data-side={side}
        data-open={isOpen ? "" : undefined}
        dir="auto"
      >
        {content}
      </span>
    </span>
  );
}
