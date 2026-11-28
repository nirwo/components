// Copied from packages/react/src/OverlayParts.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { ButtonHTMLAttributes } from "react";

import { cx } from "./cx";

export type OverlayGlyph = "info" | "check" | "warning" | "close" | "copy";

const GLYPH_PATHS: Record<OverlayGlyph, string> = {
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.6v.2",
  check: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.4l2.8 2.8L16 9.6",
  warning: "M12 4 21.5 20h-19L12 4ZM12 10v4.5M12 17.1v.2",
  close: "M6 6l12 12M18 6 6 18",
  copy: "M9 9h10v11H9zM5 15V4h10",
};

/** Private to the overlays group: a decorative line glyph that takes the current text colour. */
export function OverlayIcon({ glyph, className }: { glyph: OverlayGlyph; className?: string }) {
  return (
    <svg className={cx("pz-oicon", className)} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={GLYPH_PATHS[glyph]} />
    </svg>
  );
}

type CloseButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
  /** Accessible name, e.g. "Close settings". */
  label: string;
};

/** Private to the overlays group: a 44px icon button that closes or dismisses its parent. */
export function CloseButton({ label, className, ...rest }: CloseButtonProps) {
  return (
    <button type="button" className={cx("pz-close", className)} aria-label={label} {...rest}>
      <OverlayIcon glyph="close" />
    </button>
  );
}
