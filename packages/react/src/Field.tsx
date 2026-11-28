import { useId } from "react";
import type { InputHTMLAttributes } from "react";

import { cx } from "./cx";

export type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
};

export function Field({ label, hint, error, className, id, ...rest }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const note = error ?? hint;
  const noteId = note ? `${inputId}-note` : undefined;

  return (
    <div className={cx("pz-field", className)}>
      <label className="pz-label" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className="pz-field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        {...rest}
      />
      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
