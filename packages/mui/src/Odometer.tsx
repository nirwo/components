// Copied from packages/react/src/Odometer.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useMemo, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";

/** Ten digits and the zero again, so a wheel can turn from 9 to 0 without running backwards. */
const WHEEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const WHEEL_SIZE = 10;

export type OdometerProps = {
  /** The number to show. Each digit rolls to its new value when this changes. */
  value: number;
  /** `Intl.NumberFormat` options: currency, unit, compact notation, fraction digits and so on. */
  format?: Intl.NumberFormatOptions;
  /** BCP 47 locale. Fixed by default so the server and the browser print the same string. */
  locale?: string;
  /** Set to `polite` to have screen readers announce each new value. Off by default. */
  announce?: "off" | "polite";
  className?: string;
};

type Column = { key: string; char: string; isDigit: boolean; place: number };
type Track = { value: number; turns: Record<string, number> };

function isAsciiDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

/** One column per character, keyed by place value so the units wheel stays the units wheel. */
function toColumns(parts: ReadonlyArray<Intl.NumberFormatPart>): Column[] {
  const integerDigits = parts.filter((part) => part.type === "integer").reduce((sum, part) => sum + part.value.length, 0);
  const seen: Record<string, number> = {};
  let place = integerDigits;
  let fraction = 0;

  return parts.flatMap((part) =>
    Array.from(part.value, (char): Column => {
      if (part.type === "integer") {
        place -= 1;
        return { key: `i${place}`, char, isDigit: isAsciiDigit(char), place };
      }
      if (part.type === "fraction") {
        fraction += 1;
        return { key: `f${fraction}`, char, isDigit: isAsciiDigit(char), place: 0 };
      }
      if (part.type === "group") return { key: `g${place}`, char, isDigit: false, place };
      seen[part.type] = (seen[part.type] ?? 0) + 1;
      return { key: `${part.type}${seen[part.type]}`, char, isDigit: false, place: 0 };
    }),
  );
}

/** Where a wheel should stop: forwards to the digit when the value rose, backwards when it fell. */
function nextTurn(from: number | undefined, digit: number, isRising: boolean): number {
  if (from === undefined) return digit;
  const shown = ((from % WHEEL_SIZE) + WHEEL_SIZE) % WHEEL_SIZE;
  if (shown === digit) return from;
  const forward = (digit - shown + WHEEL_SIZE) % WHEEL_SIZE;
  return isRising ? from + forward : from - (WHEEL_SIZE - forward);
}

function advance(track: Track | null, columns: ReadonlyArray<Column>, value: number): Track {
  const turns: Record<string, number> = {};
  for (const column of columns) {
    if (!column.isDigit) continue;
    turns[column.key] = nextTurn(track?.turns[column.key], Number(column.char), value >= (track?.value ?? value));
  }
  return { value, turns };
}

function Wheel({ column, turn, isNew }: { column: Column; turn: number; isNew: boolean }) {
  const vars = { "--pz-odo-turn": turn, "--pz-odo-place": column.place } as CSSProperties;

  return (
    <span className="pz-odometer__digit" data-new={isNew ? "" : undefined}>
      <span className="pz-odometer__rest">{column.char}</span>
      <span className="pz-odometer__window">
        <span className="pz-odometer__wheel" style={vars}>
          {WHEEL.map((digit, index) => (
            <span key={index}>{digit}</span>
          ))}
        </span>
      </span>
    </span>
  );
}

/**
 * A number whose digits roll to their new value like a mechanical counter. Separators, signs
 * and currency symbols hold still, and assistive tech reads the plain formatted value.
 */
export function Odometer({ value, format, locale = "en-US", announce = "off", className }: OdometerProps) {
  const formatKey = JSON.stringify(format ?? {});
  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, JSON.parse(formatKey) as Intl.NumberFormatOptions),
    [locale, formatKey],
  );
  const columns = useMemo(() => toColumns(formatter.formatToParts(value)), [formatter, value]);
  const [track, setTrack] = useState<Track>(() => advance(null, columns, value));
  const [shownColumns, setShownColumns] = useState(columns);
  const [firstKeys] = useState(() => new Set(columns.map((column) => column.key)));

  if (shownColumns !== columns) {
    setShownColumns(columns);
    setTrack(advance(track, columns, value));
  }

  return (
    <span className={cx("pz-odometer", className)}>
      <span className="pz-sr" aria-live={announce} aria-atomic="true">
        {formatter.format(value)}
      </span>
      <span className="pz-odometer__visual" aria-hidden="true">
        {columns.map((column) =>
          column.isDigit ? (
            <Wheel
              key={column.key}
              column={column}
              turn={track.turns[column.key] ?? Number(column.char)}
              isNew={!firstKeys.has(column.key)}
            />
          ) : (
            <span key={column.key} className="pz-odometer__symbol" data-new={firstKeys.has(column.key) ? undefined : ""}>
              {column.char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
