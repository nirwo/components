// Copied from packages/react/src/OtpInput.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";

import { cx } from "./cx";

const DEFAULT_LENGTH = 6;
const NOT_DIGIT = /\D/g;
const NOT_ALPHANUMERIC = /[^a-z0-9]/gi;

export type OtpInputProps = {
  /** Names the whole group, e.g. "Verification code". */
  label: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (code: string) => void;
  /** Accept letters as well as digits. */
  isAlphanumeric?: boolean;
  hint?: string;
  /** When set, replaces the hint and marks the boxes invalid. */
  error?: string;
  isDisabled?: boolean;
  className?: string;
};

/** One box per character of a short verification code. Typing advances, Backspace goes back, paste fills every box. */
export function OtpInput({
  label,
  length = DEFAULT_LENGTH,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  isAlphanumeric = false,
  hint,
  error,
  isDisabled = false,
  className,
}: OtpInputProps) {
  const id = useId();
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const [inner, setInner] = useState(defaultValue ?? "");
  const clean = (text: string) => text.replace(isAlphanumeric ? NOT_ALPHANUMERIC : NOT_DIGIT, "").toUpperCase();
  const current = clean(value ?? inner).slice(0, length);
  const note = error ?? hint;
  const noteId = note ? `${id}-note` : undefined;

  const focusBox = (index: number) => boxes.current[Math.max(0, Math.min(index, length - 1))]?.focus();

  const commit = (next: string, focusIndex: number) => {
    setInner(next);
    focusBox(focusIndex);
    if (next === current) return;
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  /** Writes typed or autofilled text starting at a box; the code never has gaps, so writing past the end appends. */
  const writeAt = (index: number, text: string) => {
    const start = Math.min(index, current.length);
    const next = (current.slice(0, start) + text + current.slice(start + text.length)).slice(0, length);
    commit(next, start + text.length);
  };

  const removeAt = (index: number) => commit(current.slice(0, index) + current.slice(index + 1), index);

  const onInput = (index: number, typed: string, boxText: string) => {
    const text = clean(typed);
    if (text) return writeAt(index, text);
    if (boxText === "" && index < current.length) removeAt(index);
  };

  const onKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowLeft") focusBox(index - 1);
    if (event.key === "ArrowRight") focusBox(index + 1);
    if (event.key !== "Backspace") return;
    event.preventDefault();
    removeAt(index < current.length ? index : current.length - 1);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = clean(event.clipboardData.getData("text")).slice(0, length);
    if (pasted) commit(pasted, pasted.length);
  };

  return (
    <fieldset className={cx("pz-otp", className)} disabled={isDisabled} aria-describedby={noteId}>
      <legend className="pz-label">{label}</legend>
      {/* Codes read left to right in every language, so the row does not mirror. */}
      <div className="pz-otp__row" dir="ltr">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(node) => {
              boxes.current[index] = node;
            }}
            className="pz-otp__box"
            type="text"
            inputMode={isAlphanumeric ? "text" : "numeric"}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoCapitalize="characters"
            aria-label={`Character ${index + 1} of ${length}`}
            aria-invalid={error ? true : undefined}
            value={current[index] ?? ""}
            onChange={(event) => {
              const typed = (event.nativeEvent as InputEvent).data ?? event.target.value;
              onInput(index, typed, event.target.value);
            }}
            onKeyDown={(event) => onKeyDown(index, event)}
            onPaste={onPaste}
            onFocus={(event) => event.target.select()}
          />
        ))}
      </div>
      {note ? (
        <p id={noteId} className="pz-hint" data-error={error ? "" : undefined}>
          {note}
        </p>
      ) : null}
    </fieldset>
  );
}
