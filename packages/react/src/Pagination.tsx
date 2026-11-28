"use client";

import { useState } from "react";

import { Button } from "./Button";
import { cx } from "./cx";

export type PaginationProps = {
  /** Total number of pages. */
  count: number;
  /** Current page, starting at 1. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblingCount?: number;
  /** Accessible name for the landmark. */
  label?: string;
  className?: string;
};

const FIRST_PAGE = 1;
const GAP = "gap";
/** A hole of exactly one page is shown as that page, since an ellipsis would take the same room. */
const SINGLE_PAGE_HOLE = 2;

type PageEntry = number | typeof GAP;

/** First, last and the pages around the current one, with gaps where pages are left out. */
function pageEntries(count: number, current: number, siblingCount: number): PageEntry[] {
  const shown = new Set<number>([FIRST_PAGE, count]);
  for (let page = current - siblingCount; page <= current + siblingCount; page += 1) {
    if (page >= FIRST_PAGE && page <= count) shown.add(page);
  }
  const entries: PageEntry[] = [];
  let previous = 0;
  for (const page of [...shown].sort((a, b) => a - b)) {
    const hole = page - previous;
    if (hole === SINGLE_PAGE_HOLE) entries.push(previous + 1);
    if (hole > SINGLE_PAGE_HOLE) entries.push(GAP);
    entries.push(page);
    previous = page;
  }
  return entries;
}

/** Move through a long list one page at a time, or jump to a page. */
export function Pagination({
  count,
  value,
  defaultValue = FIRST_PAGE,
  onValueChange,
  siblingCount = 1,
  label = "Pagination",
  className,
}: PaginationProps) {
  const [inner, setInner] = useState(defaultValue);
  if (count < FIRST_PAGE) return null;
  const current = Math.min(Math.max(value ?? inner, FIRST_PAGE), count);

  const goTo = (page: number) => {
    setInner(page);
    onValueChange?.(page);
  };

  return (
    <nav aria-label={label} className={cx("pz-pagination", className)}>
      <Button variant="quiet" size="sm" aria-disabled={current === FIRST_PAGE} onClick={() => current > FIRST_PAGE && goTo(current - 1)}>
        Previous
      </Button>
      <ol className="pz-pagination__list">
        {pageEntries(count, current, siblingCount).map((entry, index) => (
          <li key={entry === GAP ? `${GAP}-${index}` : entry}>
            {entry === GAP ? (
              <span className="pz-pagination__gap">
                <span aria-hidden="true">…</span>
                <span className="pz-sr">More pages</span>
              </span>
            ) : (
              <button
                type="button"
                className="pz-pagination__page"
                aria-label={`Page ${entry}`}
                aria-current={entry === current ? "page" : undefined}
                onClick={() => goTo(entry)}
              >
                {entry}
              </button>
            )}
          </li>
        ))}
      </ol>
      <Button variant="quiet" size="sm" aria-disabled={current === count} onClick={() => current < count && goTo(current + 1)}>
        Next
      </Button>
    </nav>
  );
}
