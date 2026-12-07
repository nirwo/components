"use client";

import { useId, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import { cx } from "./cx";

export type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "type"> & {
  label: string;
  /** Keep the label for screen readers only, when the icon and placeholder make the purpose plain. */
  isLabelHidden?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Keys that focus this field elsewhere in the app, e.g. "/". Shown while the field is empty. */
  shortcut?: ReactNode;
};

function SearchIcon() {
  return (
    <svg className="pz-search__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zm4.7-1.8L20 20" />
    </svg>
  );
}

/** A search box with a clear button once there is something to clear. */
export function SearchField({
  label,
  isLabelHidden = false,
  value,
  defaultValue,
  onValueChange,
  onChange,
  shortcut,
  className,
  id,
  ...rest
}: SearchFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;

  const update = (next: string) => {
    setInner(next);
    onValueChange?.(next);
  };

  const clear = () => {
    update("");
    inputRef.current?.focus();
  };

  return (
    <div className={cx("pz-search", className)}>
      <label className={isLabelHidden ? "pz-sr" : "pz-label"} htmlFor={inputId}>
        {label}
      </label>
      <div className="pz-search__wrap" data-bare={isLabelHidden ? "" : undefined}>
        <SearchIcon />
        <input
          id={inputId}
          ref={inputRef}
          className="pz-search__input"
          type="search"
          dir="auto"
          enterKeyHint="search"
          aria-keyshortcuts={typeof shortcut === "string" ? shortcut : undefined}
          value={current}
          onChange={(event) => {
            onChange?.(event);
            update(event.target.value);
          }}
          {...rest}
        />
        {current !== "" ? (
          <button type="button" className="pz-search__clear" aria-label="Clear search" onClick={clear}>
            <span className="pz-search__cross" aria-hidden="true" />
          </button>
        ) : null}
        {current === "" && shortcut ? <kbd className="pz-search__shortcut">{shortcut}</kbd> : null}
      </div>
    </div>
  );
}
