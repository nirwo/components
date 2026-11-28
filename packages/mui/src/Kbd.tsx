// Copied from packages/react/src/Kbd.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { Fragment } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type KbdProps = {
  /** A single key, e.g. "Esc". */
  children?: ReactNode;
  /** Keys pressed together, in order, e.g. ["Ctrl", "K"]. Takes precedence over children. */
  keys?: ReadonlyArray<string>;
  /** What a screen reader says between keys of a combination. */
  joinLabel?: string;
  className?: string;
};

/** Key cap for a keyboard shortcut. Pass `keys` for a combination; it reads as "Ctrl plus K". */
export function Kbd({ children, keys, joinLabel = "plus", className }: KbdProps) {
  if (!keys || keys.length === 0) return <kbd className={cx("pz-kbd", className)}>{children}</kbd>;

  return (
    <kbd className={cx("pz-kbd-combo", className)}>
      {keys.map((key, index) => (
        <Fragment key={`${index}-${key}`}>
          {index > 0 ? (
            <>
              <span className="pz-kbd-combo__join" aria-hidden="true">
                +
              </span>
              <span className="pz-sr"> {joinLabel} </span>
            </>
          ) : null}
          <kbd className="pz-kbd">{key}</kbd>
        </Fragment>
      ))}
    </kbd>
  );
}
