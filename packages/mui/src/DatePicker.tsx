// Copied from packages/react/src/DatePicker.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cx } from "./cx";

export type DatePickerProps = {
  label: string;
  /** ISO date string (YYYY-MM-DD). */
  value?: string;
  /** Initial ISO date string (YYYY-MM-DD) when uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Earliest selectable date (YYYY-MM-DD). */
  min?: string;
  /** Latest selectable date (YYYY-MM-DD). */
  max?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  isDisabled?: boolean;
  className?: string;
  id?: string;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseIso(iso: string | undefined): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatReadable(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/** Calendar date picker with month stepping, keyboard navigation, and min/max bounds. */
export function DatePicker({
  label,
  value,
  defaultValue = "",
  onValueChange,
  min,
  max,
  placeholder = "Choose a date",
  hint,
  error,
  isDisabled = false,
  className,
  id,
}: DatePickerProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const dialogId = `${triggerId}-cal`;
  const note = error ?? hint;
  const noteId = note ? `${triggerId}-note` : undefined;

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayIso = toIso(today);

  const [innerValue, setInnerValue] = useState(defaultValue);
  const currentIso = value ?? innerValue;
  const selectedDate = parseIso(currentIso);

  const initialAnchor = selectedDate ?? today;
  const [viewYear, setViewYear] = useState(initialAnchor.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialAnchor.getMonth());
  const [isOpen, setIsOpen] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];

    const prevMonthTotal = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i -= 1) {
      const d = new Date(viewYear, viewMonth - 1, prevMonthTotal - i);
      cells.push({ iso: toIso(d), day: d.getDate(), inMonth: false });
    }
    for (let day = 1; day <= totalDays; day += 1) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ iso: toIso(d), day, inMonth: true });
    }
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= trailing; day += 1) {
      const d = new Date(viewYear, viewMonth + 1, day);
      cells.push({ iso: toIso(d), day, inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const isOutOfBounds = (iso: string) => Boolean((min && iso < min) || (max && iso > max));

  const stepMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectIso = (iso: string) => {
    if (isOutOfBounds(iso)) return;
    setInnerValue(iso);
    onValueChange?.(iso);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "PageUp") {
      event.preventDefault();
      stepMonth(-1);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      stepMonth(1);
    }
  };

  return (
    <div
      ref={wrapRef}
      className={cx("pz-datepicker", className)}
      onBlur={(event) => {
        if (!wrapRef.current?.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false);
        }
      }}
    >
      <label className="pz-label" htmlFor={triggerId}>
        {label}
      </label>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={isDisabled}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls={dialogId}
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        className="pz-datepicker__trigger"
        data-empty={!selectedDate ? "" : undefined}
        onClick={() => {
          if (!isOpen && selectedDate) {
            setViewYear(selectedDate.getFullYear());
            setViewMonth(selectedDate.getMonth());
          }
          setIsOpen((open) => !open);
        }}
      >
        <span className="pz-datepicker__value">
          {selectedDate ? formatReadable(selectedDate) : placeholder}
        </span>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" className="pz-datepicker__icon">
          <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 8.5h14M7 2.5v3M13 2.5v3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {isOpen ? (
        <div
          id={dialogId}
          role="dialog"
          aria-label={`Choose ${label}`}
          className="pz-datepicker__panel"
          onKeyDown={onPanelKeyDown}
        >
          <div className="pz-datepicker__head">
            <button
              type="button"
              className="pz-datepicker__nav"
              aria-label="Previous month"
              onClick={() => stepMonth(-1)}
            >
              ‹
            </button>
            <span className="pz-datepicker__month">{monthLabel(viewYear, viewMonth)}</span>
            <button
              type="button"
              className="pz-datepicker__nav"
              aria-label="Next month"
              onClick={() => stepMonth(1)}
            >
              ›
            </button>
          </div>
          <div className="pz-datepicker__weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="pz-datepicker__grid" role="grid" aria-label={monthLabel(viewYear, viewMonth)}>
            {days.map((cell) => {
              const disabled = isOutOfBounds(cell.iso);
              const isSelected = cell.iso === currentIso;
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={formatReadable(parseIso(cell.iso)!)}
                  data-outside={!cell.inMonth ? "" : undefined}
                  data-today={isToday ? "" : undefined}
                  className="pz-datepicker__day"
                  onClick={() => selectIso(cell.iso)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
          <div className="pz-datepicker__foot">
            <button
              type="button"
              className="pz-datepicker__today"
              disabled={isOutOfBounds(todayIso)}
              onClick={() => selectIso(todayIso)}
            >
              Today
            </button>
            {currentIso ? (
              <button
                type="button"
                className="pz-datepicker__clear"
                onClick={() => {
                  setInnerValue("");
                  onValueChange?.("");
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </div>
  );
}
