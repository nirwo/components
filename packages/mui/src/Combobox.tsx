// Copied from packages/react/src/Combobox.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cx } from "./cx";

export type ComboboxOption = {
  value: string;
  label: string;
  detail?: string;
  isDisabled?: boolean;
};

export type ComboboxProps = {
  label: string;
  options: ReadonlyArray<ComboboxOption>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  emptyMessage?: string;
  isDisabled?: boolean;
  className?: string;
  id?: string;
};

/** The next option that can be chosen, wrapping at the ends, or -1 when there is none. */
function nextEnabled(options: ReadonlyArray<ComboboxOption>, from: number, step: -1 | 1): number {
  for (let tried = 0, index = from; tried < options.length; tried += 1) {
    index = (index + step + options.length) % options.length;
    if (!options[index]!.isDisabled) return index;
  }
  return -1;
}

/** Searchable autocomplete select with keyboard navigation and live filtering. */
export function Combobox({
  label,
  options,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Search or choose…",
  hint,
  error,
  emptyMessage = "No matching options",
  isDisabled = false,
  className,
  id,
}: ComboboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const listId = `${inputId}-list`;
  const note = error ?? hint;
  const noteId = note ? `${inputId}-note` : undefined;

  const [innerValue, setInnerValue] = useState(defaultValue);
  const selectedValue = value ?? innerValue;
  const selectedOption = options.find((opt) => opt.value === selectedValue);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(selectedOption?.label ?? "");
  // null means "not moved yet": the chosen option when it is listed, otherwise the first that can be chosen.
  const [movedIndex, setMovedIndex] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const movedByKeyRef = useRef(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || (selectedOption && q === selectedOption.label.toLowerCase())) return options;
    return options.filter(
      (opt) => opt.label.toLowerCase().includes(q) || (opt.detail && opt.detail.toLowerCase().includes(q)),
    );
  }, [options, query, selectedOption]);

  const selectedIndex = filtered.findIndex((opt) => opt.value === selectedValue && !opt.isDisabled);
  const restingIndex = selectedIndex >= 0 ? selectedIndex : nextEnabled(filtered, -1, 1);
  const activeIndex = movedIndex !== null && movedIndex < filtered.length ? movedIndex : restingIndex;

  // The list scrolls, so an option reached with the keyboard has to be brought into view.
  useEffect(() => {
    if (!isOpen || !movedByKeyRef.current) return;
    movedByKeyRef.current = false;
    listRef.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" });
  }, [isOpen, activeIndex]);

  const open = () => {
    if (isOpen) return;
    movedByKeyRef.current = true;
    setMovedIndex(null);
    setIsOpen(true);
  };

  const moveTo = (index: number) => {
    movedByKeyRef.current = true;
    setMovedIndex(index);
  };

  const commit = (option: ComboboxOption) => {
    if (option.isDisabled) return;
    setInnerValue(option.value);
    setQuery(option.label);
    setIsOpen(false);
    onValueChange?.(option.value);
  };

  const clear = () => {
    setInnerValue("");
    setQuery("");
    setMovedIndex(null);
    onValueChange?.("");
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (isOpen) moveTo(nextEnabled(filtered, activeIndex, 1));
      else open();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isOpen) moveTo(nextEnabled(filtered, activeIndex, -1));
      else open();
    } else if (event.key === "Home" && isOpen && filtered.length > 0) {
      event.preventDefault();
      moveTo(nextEnabled(filtered, -1, 1));
    } else if (event.key === "End" && isOpen && filtered.length > 0) {
      event.preventDefault();
      moveTo(nextEnabled(filtered, 0, -1));
    } else if (event.key === "Enter" && isOpen && activeIndex >= 0) {
      event.preventDefault();
      commit(filtered[activeIndex]!);
    } else if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        setIsOpen(false);
        setQuery(selectedOption?.label ?? "");
      }
    }
  };

  return (
    <div
      ref={wrapRef}
      className={cx("pz-combobox", className)}
      onBlur={(event) => {
        if (!wrapRef.current?.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false);
          setQuery(selectedOption?.label ?? "");
        }
      }}
    >
      <label className="pz-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="pz-combobox__control">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          disabled={isDisabled}
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={isOpen && activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={noteId}
          placeholder={placeholder}
          value={isOpen ? query : (selectedOption?.label ?? query)}
          onFocus={open}
          onClick={open}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setMovedIndex(null);
          }}
          onKeyDown={onKeyDown}
          className="pz-combobox__input"
        />
        {(selectedValue || query) && !isDisabled ? (
          <button
            type="button"
            className="pz-combobox__clear"
            aria-label="Clear selection"
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={clear}
          >
            ×
          </button>
        ) : null}
        <span className="pz-combobox__chevron" aria-hidden="true" data-open={isOpen ? "" : undefined} />
      </div>

      {isOpen ? (
        <ul ref={listRef} id={listId} role="listbox" aria-label={label} className="pz-combobox__list">
          {filtered.length === 0 ? (
            <li className="pz-combobox__empty" role="presentation">
              {emptyMessage}
            </li>
          ) : (
            filtered.map((option, index) => {
              const isSelected = option.value === selectedValue;
              const isActive = index === activeIndex;
              return (
                <li
                  key={option.value}
                  id={`${listId}-opt-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.isDisabled || undefined}
                  data-active={isActive ? "" : undefined}
                  className="pz-combobox__option"
                  onMouseEnter={option.isDisabled ? undefined : () => setMovedIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    commit(option);
                  }}
                >
                  <span className="pz-combobox__opt-main">
                    <span className="pz-combobox__opt-label">{option.label}</span>
                    {option.detail ? <span className="pz-combobox__opt-detail">{option.detail}</span> : null}
                  </span>
                  {isSelected ? (
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="pz-combobox__check">
                      <path
                        d="M3 8.5l3.2 3.2L13 5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      ) : null}

      <p className="pz-sr" role="status">
        {isOpen && filtered.length === 0 ? emptyMessage : ""}
      </p>

      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
