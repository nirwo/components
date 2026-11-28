"use client";

import { useId, useState } from "react";

import { cx } from "./cx";

export type NumberStepperProps = {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Form field name. */
  name?: string;
  isDisabled?: boolean;
  className?: string;
};

function countDecimals(step: number): number {
  return String(step).split(".")[1]?.length ?? 0;
}

/** Clamps to the range and trims floating-point noise to the precision of `step`. */
function tidy(raw: number, { min, max, step }: { min: number; max: number; step: number }): number {
  const clamped = Math.min(max, Math.max(min, raw));
  return Number(clamped.toFixed(countDecimals(step)));
}

/** A small whole or stepped number, adjustable by typing, arrow keys, or the minus and plus buttons. */
export function NumberStepper({
  label,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  hint,
  error,
  name,
  isDisabled = false,
  className,
}: NumberStepperProps) {
  const id = useId();
  const range = { min, max, step };
  const [inner, setInner] = useState(() => tidy(defaultValue ?? min, range));
  /** What the user is mid-way through typing; null when the box mirrors the committed value. */
  const [draft, setDraft] = useState<string | null>(null);
  const current = value ?? inner;
  const note = error ?? hint;
  const noteId = note ? `${id}-note` : undefined;

  const commit = (raw: number) => {
    const next = tidy(raw, range);
    setInner(next);
    setDraft(null);
    if (next !== current) onValueChange?.(next);
  };

  const onType = (text: string) => {
    const typed = Number(text);
    const isUsable = text.trim() !== "" && Number.isFinite(typed) && typed >= min && typed <= max;
    if (!isUsable) return setDraft(text);
    commit(typed);
  };

  return (
    <div className={cx("pz-numstep", className)}>
      <label className="pz-label" htmlFor={id}>
        {label}
      </label>
      <div className="pz-numstep__row" data-invalid={error ? "" : undefined}>
        <button
          type="button"
          className="pz-numstep__button"
          aria-label={`Decrease ${label}`}
          disabled={isDisabled || current <= min}
          onClick={() => commit(current - step)}
        >
          <span className="pz-numstep__glyph" aria-hidden="true" />
        </button>
        <input
          id={id}
          className="pz-numstep__input"
          type="number"
          inputMode={countDecimals(step) > 0 ? "decimal" : "numeric"}
          name={name}
          min={min}
          max={max === Number.MAX_SAFE_INTEGER ? undefined : max}
          step={step}
          value={draft ?? current}
          disabled={isDisabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          onChange={(event) => onType(event.target.value)}
          onBlur={() => setDraft(null)}
        />
        <button
          type="button"
          className="pz-numstep__button"
          aria-label={`Increase ${label}`}
          disabled={isDisabled || current >= max}
          onClick={() => commit(current + step)}
        >
          <span className="pz-numstep__glyph" data-plus="" aria-hidden="true" />
        </button>
      </div>
      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
