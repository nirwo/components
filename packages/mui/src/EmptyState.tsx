// Copied from packages/react/src/EmptyState.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { ReactNode } from "react";

import { cx } from "./cx";

export type EmptyStateProps = {
  /** Decorative picture or icon. Hidden from assistive tech. */
  illustration?: ReactNode;
  title: string;
  /** One sentence that says what to do next. */
  children?: ReactNode;
  /** The single main action, usually a Button. */
  action?: ReactNode;
  /** Heading level for the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

/** Fills a view that has no content yet and points at the one thing to do about it. */
export function EmptyState({ illustration, title, children, action, headingLevel = 3, className }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div className={cx("pz-empty", className)}>
      {illustration ? (
        <div className="pz-empty__art" aria-hidden="true">
          {illustration}
        </div>
      ) : null}
      <Heading className="pz-empty__title" dir="auto">
        {title}
      </Heading>
      {children ? <p className="pz-empty__copy">{children}</p> : null}
      {action ? <div className="pz-empty__action">{action}</div> : null}
    </div>
  );
}
