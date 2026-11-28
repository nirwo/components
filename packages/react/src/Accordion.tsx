"use client";

import { useId } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type AccordionItem = { id: string; title: string; content: ReactNode; isDefaultOpen?: boolean };

export type AccordionProps = {
  items: ReadonlyArray<AccordionItem>;
  /** Opening one section closes the others. */
  isSingleOpen?: boolean;
  className?: string;
};

/** Stacked sections that expand in place, built on native details and summary. */
export function Accordion({ items, isSingleOpen = false, className }: AccordionProps) {
  const groupName = useId();

  return (
    <div className={cx("pz-accordion", className)}>
      {items.map((item) => (
        <details
          key={item.id}
          className="pz-accordion__item"
          name={isSingleOpen ? groupName : undefined}
          open={item.isDefaultOpen ? true : undefined}
        >
          <summary className="pz-accordion__summary">
            <span dir="auto">{item.title}</span>
            <span className="pz-accordion__chevron" aria-hidden="true" />
          </summary>
          <div className="pz-accordion__body">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
