import type { HTMLAttributes } from "react";

import { cx } from "./cx";

export type SurfaceProps = HTMLAttributes<HTMLDivElement> & { tone?: "raised" | "sunken" };

export function Surface({ tone = "raised", className, ...rest }: SurfaceProps) {
  return <div className={cx("pz-surface", className)} data-tone={tone} {...rest} />;
}
