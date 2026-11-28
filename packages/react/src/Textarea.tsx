"use client";

import { useId, useState } from "react";
import type { TextareaHTMLAttributes } from "react";

import { cx } from "./cx";

/** Screen readers hear the remaining count only once it drops to this many characters. */
const ANNOUNCE_REMAINING_FROM = 20;
const DEFAULT_ROWS = 4;

export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue"> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the textarea invalid. */
  error?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/** Longer free text, with a live character count when `maxLength` is set. */
export function Textarea({
  label,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  onChange,
  maxLength,
  rows = DEFAULT_ROWS,
  className,
  id,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const areaId = id ?? autoId;
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const note = error ?? hint;
  const noteId = note ? `${areaId}-note` : undefined;
  const hasCount = maxLength !== undefined;
  const remaining = hasCount ? maxLength - current.length : 0;
  const shouldAnnounce = hasCount && remaining <= ANNOUNCE_REMAINING_FROM;

  return (
    <div className={cx("pz-textarea", className)}>
      <label className="pz-label" htmlFor={areaId}>
        {label}
      </label>
      <textarea
        id={areaId}
        className="pz-textarea__input"
        dir="auto"
        rows={rows}
        maxLength={maxLength}
        value={current}
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        onChange={(event) => {
          setInner(event.target.value);
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
        {...rest}
      />
      <div className="pz-textarea__foot">
        {note ? (
          <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
            {note}
          </p>
        ) : null}
        {hasCount ? (
          <p className="pz-textarea__count" data-full={remaining <= 0 ? "" : undefined}>
            <span aria-hidden="true">
              {current.length} / {maxLength}
            </span>
            <span className="pz-sr" aria-live="polite">
              {shouldAnnounce ? `${remaining} characters left` : ""}
            </span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
