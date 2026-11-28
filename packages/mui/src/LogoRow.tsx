// Copied from packages/react/src/LogoRow.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { Children, useId } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type LogoRowProps = {
  /** Visible caption, e.g. who these names are. It also names the list. */
  caption: string;
  /** Names as text, or logo nodes that carry their own text alternative. */
  items: ReadonlyArray<ReactNode>;
  className?: string;
};

/** A "used by" row: a caption and an evenly spaced list of names or logos. */
export function LogoRow({ caption, items, className }: LogoRowProps) {
  const captionId = useId();

  return (
    <div className={cx("pz-section", "pz-logos", className)}>
      <div className="pz-logos__layout">
        <p id={captionId} className="pz-logos__caption">
          {caption}
        </p>
        <ul className="pz-logos__list" aria-labelledby={captionId}>
          {Children.map(items, (item) => (
            <li className="pz-logos__item">{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
