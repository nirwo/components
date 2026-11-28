"use client";

import { cx } from "./cx";

export type TagProps = {
  label: string;
  /** Shows a small dot before the label. */
  hasDot?: boolean;
  /** When set, the tag gets a remove button that calls this. */
  onRemove?: () => void;
  /** Verb used to name the remove button, followed by the label. */
  removeLabel?: string;
  className?: string;
};

/** Small chip for something the user has applied and can take away again, such as a topic or a filter. */
export function Tag({ label, hasDot = false, onRemove, removeLabel = "Remove", className }: TagProps) {
  return (
    <span className={cx("pz-tag", className)} data-removable={onRemove ? "" : undefined}>
      {hasDot ? <span className="pz-tag__dot" aria-hidden="true" /> : null}
      <span className="pz-tag__label" dir="auto">
        {label}
      </span>
      {onRemove ? (
        <button type="button" className="pz-tag__remove" aria-label={`${removeLabel} ${label}`} onClick={onRemove}>
          <svg className="pz-tag__cross" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
          </svg>
        </button>
      ) : null}
    </span>
  );
}
