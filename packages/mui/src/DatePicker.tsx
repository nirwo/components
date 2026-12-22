// Copied from packages/react/src/DatePicker.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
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
  // new Date() rolls 2026-02-31 over to March, so a date that does not read back the same is not a date.
  return toIso(d) === iso ? d : null;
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

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Moves by whole months and keeps the day where it can: January 31 goes to February 28. */
function addMonths(date: Date, months: number): Date {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}

/** The day a key moves to, or null when the key is not a calendar key. */
function dayForKey(event: KeyboardEvent<HTMLElement>, from: Date): Date | null {
  const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
  switch (event.key) {
    case "ArrowRight":
      return addDays(from, forward);
    case "ArrowLeft":
      return addDays(from, -forward);
    case "ArrowDown":
      return addDays(from, 7);
    case "ArrowUp":
      return addDays(from, -7);
    case "Home":
      return addDays(from, -from.getDay());
    case "End":
      return addDays(from, 6 - from.getDay());
    case "PageUp":
      return addMonths(from, event.shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(from, event.shiftKey ? 12 : 1);
    default:
      return null;
  }
}

function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/**
 * Calendar date picker with month stepping, keyboard navigation, and min/max bounds.
 * In the calendar, arrow keys move by day and week, Home and End go to the ends of the week, and
 * Page Up and Page Down move by month, or by year with Shift.
 */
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
  const labelId = `${triggerId}-label`;
  const valueId = `${triggerId}-value`;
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

  const isOutOfBounds = (iso: string) => Boolean((min && iso < min) || (max && iso > max));
  const clampToBounds = (iso: string) => {
    if (min && iso < min) return min;
    if (max && iso > max) return max;
    return iso;
  };

  // The one day in the tab order. The calendar shows the month it is in.
  const [activeIso, setActiveIso] = useState(() => clampToBounds(toIso(selectedDate ?? today)));
  const activeDate = parseIso(activeIso) ?? today;
  const viewYear = activeDate.getFullYear();
  const viewMonth = activeDate.getMonth();
  const [isOpen, setIsOpen] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const movesFocusRef = useRef(false);

  // Opening and the arrow keys move focus to the active day. The month buttons keep focus on themselves.
  useEffect(() => {
    if (!isOpen || !movesFocusRef.current) return;
    movesFocusRef.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [isOpen, activeIso]);

  const weeks = useMemo(() => {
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
    return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
  }, [viewYear, viewMonth]);

  const canGoBack = !min || toIso(new Date(viewYear, viewMonth, 0)) >= min;
  const canGoForward = !max || toIso(new Date(viewYear, viewMonth + 1, 1)) <= max;
  const stepMonth = (delta: -1 | 1) => {
    if (delta < 0 ? canGoBack : canGoForward) setActiveIso(clampToBounds(toIso(addMonths(activeDate, delta))));
  };

  const selectIso = (iso: string) => {
    if (isOutOfBounds(iso)) return;
    setInnerValue(iso);
    onValueChange?.(iso);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const toggle = () => {
    if (!isOpen) {
      movesFocusRef.current = true;
      setActiveIso(clampToBounds(toIso(selectedDate ?? today)));
    }
    setIsOpen(!isOpen);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || !isOpen) return;
    event.preventDefault();
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = dayForKey(event, activeDate);
    if (!next) return;
    event.preventDefault();
    const nextIso = clampToBounds(toIso(next));
    if (nextIso === activeIso) return;
    movesFocusRef.current = true;
    setActiveIso(nextIso);
  };

  return (
    <div
      ref={wrapRef}
      className={cx("pz-datepicker", className)}
      // Safari does not focus a clicked button. Focus lands here instead of leaving, so the panel stays open.
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!wrapRef.current?.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false);
        }
      }}
    >
      <label id={labelId} className="pz-label" htmlFor={triggerId}>
        {label}
      </label>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={isDisabled}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls={isOpen ? dialogId : undefined}
        aria-labelledby={`${labelId} ${valueId}`}
        aria-describedby={noteId}
        className="pz-datepicker__trigger"
        data-empty={!selectedDate ? "" : undefined}
        data-invalid={error ? "" : undefined}
        onClick={toggle}
      >
        <span id={valueId} className="pz-datepicker__value">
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
        >
          <div className="pz-datepicker__head">
            <button
              type="button"
              className="pz-datepicker__nav"
              aria-label="Previous month"
              aria-disabled={canGoBack ? undefined : true}
              onClick={() => stepMonth(-1)}
            >
              ‹
            </button>
            <span className="pz-datepicker__month" aria-live="polite">{monthLabel(viewYear, viewMonth)}</span>
            <button
              type="button"
              className="pz-datepicker__nav"
              aria-label="Next month"
              aria-disabled={canGoForward ? undefined : true}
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
          <div
            ref={gridRef}
            className="pz-datepicker__grid"
            role="grid"
            aria-label={monthLabel(viewYear, viewMonth)}
            onKeyDown={onGridKeyDown}
          >
            {weeks.map((week) => (
              <div key={week[0]!.iso} role="row" className="pz-datepicker__week">
                {week.map((cell) => {
                  const isToday = cell.iso === todayIso;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      role="gridcell"
                      tabIndex={cell.iso === activeIso ? 0 : -1}
                      disabled={isOutOfBounds(cell.iso)}
                      aria-selected={cell.iso === currentIso}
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
            ))}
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
