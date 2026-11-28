// Copied from packages/react/src/NotificationStack.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef } from "react";

import { Badge } from "./Badge";
import { Button } from "./Button";
import { cx } from "./cx";
import { Surface } from "./Surface";

export type StackNotification = {
  id: string;
  title: string;
  body?: string;
  /** Time as shown, e.g. "12 min ago". */
  time: string;
  /** Machine-readable time for the same moment. */
  dateTime?: string;
  isUnread: boolean;
};

export type NotificationStackProps = {
  title: string;
  items: ReadonlyArray<StackNotification>;
  onDismiss: (id: string) => void;
  onMarkAllRead: () => void;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

/** Keeps keyboard focus in the list when the row holding it is removed. */
function focusNeighbour(button: HTMLButtonElement, fallback: HTMLElement | null) {
  const row = button.closest("li");
  const neighbour = row?.nextElementSibling ?? row?.previousElementSibling;
  (neighbour?.querySelector<HTMLButtonElement>("button") ?? fallback)?.focus();
}

/** Notifications with unread markers, a running count, per-item dismiss and "mark all read". */
export function NotificationStack({
  title,
  items,
  onDismiss,
  onMarkAllRead,
  headingLevel = 3,
  emptyText = "You are all caught up.",
  className,
}: NotificationStackProps) {
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const unreadCount = items.filter((item) => item.isUnread).length;
  const Heading = `h${headingLevel}` as const;

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <div className="pz-widget__head">
        <Heading id={titleId} ref={headingRef} tabIndex={-1} className="pz-widget__title">
          {title}
        </Heading>
        <Badge tone={unreadCount ? "primary" : "neutral"} aria-live="polite">
          {unreadCount ? `${unreadCount} unread` : "None unread"}
        </Badge>
      </div>
      {items.length === 0 ? <p className="pz-widget__empty">{emptyText}</p> : null}
      <ul className="pz-notes__list">
        {items.map((item) => (
          <li key={item.id} className="pz-notes__item" data-unread={item.isUnread ? "" : undefined}>
            <span className="pz-notes__mark" aria-hidden="true" />
            <div>
              <p className="pz-notes__title" dir="auto">
                {item.isUnread ? <span className="pz-sr">Unread: </span> : null}
                {item.title}
              </p>
              {item.body ? (
                <p className="pz-widget__note" dir="auto">
                  {item.body}
                </p>
              ) : null}
              <time className="pz-notes__time" dateTime={item.dateTime}>
                {item.time}
              </time>
            </div>
            <button
              type="button"
              className="pz-notes__dismiss"
              aria-label={`Dismiss: ${item.title}`}
              onClick={(event) => {
                focusNeighbour(event.currentTarget, headingRef.current);
                onDismiss(item.id);
              }}
            />
          </li>
        ))}
      </ul>
      {items.length > 0 ? (
        <Button variant="quiet" className="pz-widget__action" aria-disabled={unreadCount === 0} onClick={() => unreadCount > 0 && onMarkAllRead?.()}>
          Mark all read
        </Button>
      ) : null}
    </Surface>
  );
}
