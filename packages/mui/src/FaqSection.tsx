// Copied from packages/react/src/FaqSection.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

const MAX_HEADING_LEVEL = 6;

export type FaqItem = { question: string; answer: ReactNode };

export type FaqSectionProps = {
  heading: string;
  lede?: ReactNode;
  items: ReadonlyArray<FaqItem>;
  /** Close the open answer when another question is opened. */
  isExclusive?: boolean;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** Common questions with answers that open in place. Built on details and summary, so it works without script. */
export function FaqSection({ heading, lede, items, isExclusive = false, headingLevel = 2, className }: FaqSectionProps) {
  const titleId = useId();
  const groupName = useId();
  const HeadingTag = `h${headingLevel}` as const;
  const QuestionTag = `h${Math.min(headingLevel + 1, MAX_HEADING_LEVEL)}` as "h2" | "h3" | "h4" | "h5" | "h6";

  return (
    <section className={cx("pz-section", "pz-faq", className)} aria-labelledby={titleId}>
      <div className="pz-faq__layout">
        <div>
          <HeadingTag id={titleId} className="pz-section__title">
            {heading}
          </HeadingTag>
          {lede ? <p className="pz-section__lede">{lede}</p> : null}
        </div>
        <div className="pz-faq__list">
          {items.map((item) => (
            <details key={item.question} className="pz-faq__item" name={isExclusive ? groupName : undefined}>
              <summary className="pz-faq__question">
                <QuestionTag className="pz-faq__heading" dir="auto">
                  {item.question}
                </QuestionTag>
                <span className="pz-faq__sign" aria-hidden="true" />
              </summary>
              <div className="pz-faq__answer" dir="auto">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
