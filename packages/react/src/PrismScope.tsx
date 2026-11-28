import type { CSSProperties, HTMLAttributes } from "react";

import { cx } from "./cx";

export type PrismScopeProps = HTMLAttributes<HTMLDivElement> & {
  /** Hue in degrees (0-360). Every colour inside the scope derives from it. */
  hue?: number;
  /** Force a scheme. Leave unset to follow the page's `color-scheme`. */
  scheme?: "light" | "dark";
};

/** Wrap any part of an app to give it Prism tokens. */
export function PrismScope({ hue, scheme, className, style, ...rest }: PrismScopeProps) {
  const scoped = {
    ...(hue === undefined ? {} : { "--pz-hue": hue }),
    ...(scheme ? { colorScheme: scheme } : {}),
    ...style,
  } as CSSProperties;

  return <div className={cx("pz", className)} style={scoped} {...rest} />;
}
