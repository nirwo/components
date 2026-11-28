"use client";

import { useId } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";

import { cx } from "./cx";

export type SelectOption = { value: string; label: string; isDisabled?: boolean };

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the select invalid. */
  error?: string;
  /** Choices to list. Pass `children` instead for option groups. */
  options?: ReadonlyArray<SelectOption>;
  /** Shown as a first, unselectable choice until the user picks one. */
  placeholder?: string;
  onValueChange?: (value: string) => void;
  children?: ReactNode;
};

/** Pick one value from a longer list, using the platform's own menu. */
export function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  onValueChange,
  onChange,
  className,
  id,
  children,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const note = error ?? hint;
  const noteId = note ? `${selectId}-note` : undefined;
  const isUnset = rest.value === undefined && rest.defaultValue === undefined;

  return (
    <div className={cx("pz-select", className)}>
      <label className="pz-label" htmlFor={selectId}>
        {label}
      </label>
      <div className="pz-select__wrap">
        <select
          id={selectId}
          className="pz-select__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          defaultValue={placeholder && isUnset ? "" : undefined}
          onChange={(event) => {
            onChange?.(event);
            onValueChange?.(event.target.value);
          }}
          {...rest}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options?.map((option) => (
            <option key={option.value} value={option.value} disabled={option.isDisabled}>
              {option.label}
            </option>
          ))}
          {children}
        </select>
      </div>
      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
