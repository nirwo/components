import type { HTMLAttributes } from "react";

import { cx } from "./cx";

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "primary" | "spark" | "danger";
};

export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return <span className={cx("pz-badge", className)} data-tone={tone} {...rest} />;
}
