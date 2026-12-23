// Copied from packages/react/src/SchemeToggle.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { cx } from "./cx";
import { irisFrom } from "./irisFrom";

export type Scheme = "light" | "dark";

export type SchemeToggleProps = {
  /** The scheme in use. */
  scheme: Scheme;
  /** Set the scope's `scheme` here. The new look opens as a circle out of the button. */
  onSchemeChange: (scheme: Scheme) => void;
  /** Names the button. It reads as pressed while the scheme is dark. */
  label?: string;
  className?: string;
};

/** Switches a scope between light and dark. Remembering the choice is up to the page. */
export function SchemeToggle({ scheme, onSchemeChange, label = "Dark mode", className }: SchemeToggleProps) {
  const next = scheme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={cx("pz-scheme", className)}
      aria-label={label}
      aria-pressed={scheme === "dark"}
      onClick={(event) => irisFrom(event.currentTarget, () => onSchemeChange(next))}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g className="pz-scheme__sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6" />
        </g>
        <path className="pz-scheme__moon" d="M15.5 14.5A6.2 6.2 0 0 1 9.2 5.2 6.4 6.4 0 1 0 15.5 14.5Z" />
      </svg>
    </button>
  );
}
