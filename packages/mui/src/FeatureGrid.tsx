// Copied from packages/react/src/FeatureGrid.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";

const MAX_HEADING_LEVEL = 6;
const WIDE_COLUMNS = 2;

export type FeatureItem = {
  title: string;
  body: ReactNode;
  /** Decorative icon. Give it aria-hidden; the title carries the meaning. */
  icon?: ReactNode;
};

export type FeatureGridProps = {
  heading: string;
  lede?: ReactNode;
  /** Three to six features. The first one is shown larger, so put the most important first. */
  features: ReadonlyArray<FeatureItem>;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** What the product does: one leading feature set large, the rest as a quiet ruled list beside it. */
export function FeatureGrid({ heading, lede, features, headingLevel = 2, className }: FeatureGridProps) {
  const titleId = useId();
  const HeadingTag = `h${headingLevel}` as const;
  const ItemTag = `h${Math.min(headingLevel + 1, MAX_HEADING_LEVEL)}` as "h2" | "h3" | "h4" | "h5" | "h6";
  const rest = Math.max(1, features.length - 1);
  const vars = { "--pz-rest": rest, "--pz-rest-half": Math.ceil(rest / WIDE_COLUMNS) } as CSSProperties;

  return (
    <section className={cx("pz-section", "pz-features", className)} aria-labelledby={titleId}>
      <HeadingTag id={titleId} className="pz-section__title">
        {heading}
      </HeadingTag>
      {lede ? <p className="pz-section__lede">{lede}</p> : null}
      <ul className="pz-features__list" style={vars}>
        {features.map((feature, index) => (
          <li key={feature.title} className="pz-features__item" data-lead={index === 0 ? "" : undefined}>
            {feature.icon ? <span className="pz-features__icon">{feature.icon}</span> : null}
            <div className="pz-features__text">
              <ItemTag className="pz-features__name">{feature.title}</ItemTag>
              <p className="pz-features__body">{feature.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
