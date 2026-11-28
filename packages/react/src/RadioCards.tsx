"use client";

import { useId, useState } from "react";

import { cx } from "./cx";

export type RadioCardOption<T extends string> = {
  value: T;
  title: string;
  description?: string;
  /** Short extra fact shown beside the title, e.g. a price. */
  meta?: string;
  isDisabled?: boolean;
};

export type RadioCardsProps<T extends string> = {
  label: string;
  options: ReadonlyArray<RadioCardOption<T>>;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  hint?: string;
  /** Form field name. Generated when omitted. */
  name?: string;
  className?: string;
};

/** Pick one option when each needs a title and a sentence of explanation. Arrow keys move the selection. */
export function RadioCards<T extends string>({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  hint,
  name,
  className,
}: RadioCardsProps<T>) {
  const autoId = useId();
  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;
  const hintId = hint ? `${autoId}-hint` : undefined;

  const choose = (next: T) => {
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <fieldset className={cx("pz-radio-cards", className)} aria-describedby={hintId}>
      <legend className="pz-label">{label}</legend>
      <div className="pz-radio-cards__grid">
        {options.map((option) => (
          <label key={option.value} className="pz-radio-cards__card">
            <input
              type="radio"
              className="pz-radio-cards__input"
              name={name ?? autoId}
              value={option.value}
              checked={option.value === selected}
              disabled={option.isDisabled}
              onChange={() => choose(option.value)}
            />
            <span className="pz-radio-cards__mark" aria-hidden="true" />
            <span className="pz-radio-cards__text">
              <span className="pz-radio-cards__title" dir="auto">
                {option.title}
              </span>
              {option.description ? (
                <span className="pz-radio-cards__description" dir="auto">
                  {option.description}
                </span>
              ) : null}
            </span>
            {option.meta ? <span className="pz-radio-cards__meta">{option.meta}</span> : null}
          </label>
        ))}
      </div>
      {hint ? (
        <p id={hintId} className="pz-hint">
          {hint}
        </p>
      ) : null}
    </fieldset>
  );
}
