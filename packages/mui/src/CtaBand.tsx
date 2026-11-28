// Copied from packages/react/src/CtaBand.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type CtaBandProps = {
  headline: string;
  /** One sentence that removes the last doubt. */
  body?: ReactNode;
  /** One or two actions. Kit buttons recolour themselves to read on the band. */
  actions: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** Closing call to action on a band of the primary colour. Use once, near the end of a page. */
export function CtaBand({ headline, body, actions, headingLevel = 2, className }: CtaBandProps) {
  const titleId = useId();
  const HeadingTag = `h${headingLevel}` as const;

  return (
    <section className={cx("pz-section", "pz-cta", className)} aria-labelledby={titleId}>
      <div className="pz-cta__inner">
        <div>
          <HeadingTag id={titleId} className="pz-section__title">
            {headline}
          </HeadingTag>
          {body ? <p className="pz-section__lede">{body}</p> : null}
        </div>
        <div className="pz-cta__actions">{actions}</div>
      </div>
    </section>
  );
}
