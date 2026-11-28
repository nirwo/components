// Copied from packages/react/src/Hero.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type HeroProps = {
  headline: string;
  /** Supporting paragraph under the headline. */
  lede?: ReactNode;
  /** Main action, usually a primary Button or a link styled as one. */
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  /** One short reassurance under the actions, e.g. what the free plan includes. */
  note?: ReactNode;
  /** Picture, player or product shot shown beside the text. It stacks under the text when the section is narrow. */
  media?: ReactNode;
  mediaPosition?: "start" | "end";
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** Opening section of a page: what the product is, the first action to take, and something to look at. */
export function Hero({
  headline,
  lede,
  primaryAction,
  secondaryAction,
  note,
  media,
  mediaPosition = "end",
  headingLevel = 2,
  className,
}: HeroProps) {
  const titleId = useId();
  const HeadingTag = `h${headingLevel}` as const;
  const hasActions = Boolean(primaryAction || secondaryAction);

  return (
    <section className={cx("pz-section", "pz-hero", className)} aria-labelledby={titleId}>
      <div className="pz-hero__layout">
        <div className="pz-hero__text">
          <HeadingTag id={titleId} className="pz-section__title pz-hero__title">
            {headline}
          </HeadingTag>
          {lede ? <p className="pz-section__lede">{lede}</p> : null}
          {hasActions ? (
            <div className="pz-hero__actions">
              {primaryAction}
              {secondaryAction}
            </div>
          ) : null}
          {note ? <p className="pz-hero__note">{note}</p> : null}
        </div>
        {media ? (
          <div className="pz-hero__media" data-position={mediaPosition}>
            <div className="pz-hero__screen">{media}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
