"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";
import { CloseButton } from "./OverlayParts";

export type BannerProps = {
  /** The announcement, kept to one or two short sentences. */
  children: ReactNode;
  /** One link or button that follows up on the announcement. */
  action?: ReactNode;
  /** Accessible name of the strip as a page region. */
  label?: string;
  /** Set to false for announcements people must not hide. */
  isDismissible?: boolean;
  /** Called after the banner hides itself, e.g. to remember the choice. */
  onDismiss?: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string;
  className?: string;
};

/** Full-width strip for one announcement that concerns the whole page. */
export function Banner({
  children,
  action,
  label = "Announcement",
  isDismissible = true,
  onDismiss,
  dismissLabel = "Dismiss announcement",
  className,
}: BannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const dismiss = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  return (
    <section className={cx("pz-banner", className)} aria-label={label}>
      <div className="pz-banner__message" dir="auto">
        {children}
      </div>
      {action ? <div className="pz-banner__action">{action}</div> : null}
      {isDismissible ? <CloseButton className="pz-banner__close" label={dismissLabel} onClick={dismiss} /> : null}
    </section>
  );
}
