// Copied from packages/react/src/Timeline.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { ReactNode } from "react";

import { Badge } from "./Badge";
import { cx } from "./cx";

export type TimelineItem = {
  id: string;
  title: string;
  /** The date as it should be read, e.g. "12 November". */
  date: string;
  /** Machine-readable date for the same moment, e.g. "2026-11-12". */
  dateTime?: string;
  description?: ReactNode;
  /** Marks where things stand now. Use on one item, usually the most recent. */
  isCurrent?: boolean;
};

export type TimelineProps = {
  /** Names the list, e.g. "Episode 48 history". */
  label: string;
  /** Events in the order they should be read. */
  items: ReadonlyArray<TimelineItem>;
  /** Text on the marker of the current item. */
  currentLabel?: string;
  emptyMessage?: string;
  className?: string;
};

/** Dated events in order, joined by a line, with the current one called out. */
export function Timeline({
  label,
  items,
  currentLabel = "Latest",
  emptyMessage = "Nothing has happened yet.",
  className,
}: TimelineProps) {
  if (items.length === 0) return <p className={cx("pz-hint", className)}>{emptyMessage}</p>;

  return (
    <ol className={cx("pz-timeline", className)} aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className="pz-timeline__item" aria-current={item.isCurrent ? "true" : undefined}>
          <span className="pz-timeline__dot" data-current={item.isCurrent ? "" : undefined} aria-hidden="true" />
          <p className="pz-timeline__when">
            <time dateTime={item.dateTime}>{item.date}</time>
            {item.isCurrent ? <Badge tone="spark">{currentLabel}</Badge> : null}
          </p>
          <p className="pz-timeline__title" dir="auto">
            {item.title}
          </p>
          {item.description ? <div className="pz-timeline__description">{item.description}</div> : null}
        </li>
      ))}
    </ol>
  );
}
