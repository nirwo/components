// Copied from packages/react/src/Bento.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties, HTMLAttributes } from "react";

import { cx } from "./cx";

export type BentoProps = HTMLAttributes<HTMLDivElement> & { columns?: number; gap?: number };

/** Grid of unequal cells. Cells stack when the grid itself gets narrow, wherever it is placed. */
export function Bento({ columns = 6, gap = 20, className, children, ...rest }: BentoProps) {
  const vars = { "--pz-cols": columns, "--pz-gap": `${gap}px` } as CSSProperties;

  return (
    <div className={cx("pz-bento", className)} {...rest}>
      <div className="pz-bento__grid" style={vars}>
        {children}
      </div>
    </div>
  );
}

export type BentoCellProps = HTMLAttributes<HTMLDivElement> & { span?: number };

export function BentoCell({ span = 2, className, style, ...rest }: BentoCellProps) {
  const vars = { "--pz-span": span, ...style } as CSSProperties;

  return <div className={cx("pz-bento__cell", className)} style={vars} {...rest} />;
}
