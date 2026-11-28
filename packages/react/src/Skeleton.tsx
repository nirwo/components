import type { CSSProperties } from "react";

import { cx } from "./cx";

export type SkeletonProps = {
  /** Text draws lines of copy, block a card or image, circle an avatar. */
  variant?: "text" | "block" | "circle";
  /** Number of lines for the text variant. The last one is shorter. */
  lines?: number;
  /** Any CSS length. Numbers are pixels. */
  width?: number | string;
  /** Any CSS length. Numbers are pixels. */
  height?: number | string;
  className?: string;
};

const toLength = (value: number | string | undefined) => (typeof value === "number" ? `${value}px` : value);

/** Placeholder in the shape of content that is loading. Put aria-busy="true" on the parent while it shows. */
export function Skeleton({ variant = "text", lines = 1, width, height, className }: SkeletonProps) {
  const vars = { "--pz-skel-w": toLength(width), "--pz-skel-h": toLength(height) } as CSSProperties;
  const lineCount = variant === "text" ? Math.max(1, Math.floor(lines)) : 1;

  return (
    <span className={cx("pz-skel", className)} data-variant={variant} style={vars} aria-hidden="true">
      {Array.from({ length: lineCount }, (_, index) => (
        <span key={index} className="pz-skel__bone" />
      ))}
    </span>
  );
}
