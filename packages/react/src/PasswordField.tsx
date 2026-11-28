"use client";

import { useId, useState } from "react";
import type { InputHTMLAttributes } from "react";

import { cx } from "./cx";

const STRENGTH_STEPS = [1, 2, 3, 4] as const;
const DEFAULT_STRENGTH_LABELS = ["Too easy to guess", "Weak", "Fair", "Good", "Strong"] as const;

export type PasswordStrength = 0 | 1 | 2 | 3 | 4;

export type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Shows the strength meter. Score it yourself; 0 is weakest, 4 strongest. */
  strength?: PasswordStrength;
  /** Five names for the scores 0 to 4, to replace or translate the defaults. */
  strengthLabels?: readonly [string, string, string, string, string];
};

function EyeIcon({ isCrossed }: { isCrossed: boolean }) {
  return (
    <svg className="pz-password__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.75" />
      {isCrossed ? <path d="M4 4l16 16" /> : null}
    </svg>
  );
}

/** A password box with a show/hide toggle and, when scored, a labelled strength meter. */
export function PasswordField({
  label,
  hint,
  error,
  strength,
  strengthLabels = DEFAULT_STRENGTH_LABELS,
  className,
  id,
  ...rest
}: PasswordFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [isVisible, setIsVisible] = useState(false);
  const note = error ?? hint;
  const hasMeter = strength !== undefined;
  const describedBy = cx(note && `${inputId}-note`, hasMeter && `${inputId}-strength`) || undefined;

  return (
    <div className={cx("pz-password", className)}>
      <label className="pz-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="pz-password__wrap">
        <input
          id={inputId}
          className="pz-password__input"
          type={isVisible ? "text" : "password"}
          dir="ltr"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
        <button
          type="button"
          className="pz-password__toggle"
          aria-pressed={isVisible}
          aria-label="Show password"
          onClick={() => setIsVisible((wasVisible) => !wasVisible)}
        >
          <EyeIcon isCrossed={isVisible} />
        </button>
      </div>
      {hasMeter ? (
        <p id={`${inputId}-strength`} className="pz-password__strength" data-strength={strength}>
          <span className="pz-password__bars" aria-hidden="true">
            {STRENGTH_STEPS.map((step) => (
              <span key={step} className="pz-password__bar" data-on={step <= strength ? "" : undefined} />
            ))}
          </span>
          <span className="pz-password__level" aria-live="polite">
            Strength: {strengthLabels[strength]}
          </span>
        </p>
      ) : null}
      {note ? (
        <p id={`${inputId}-note`} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
