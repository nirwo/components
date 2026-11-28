/** Pure helpers for `Odometer`: which wheels to draw and where each one should stop. */

const WHEEL_SIZE = 10;

export type OdometerColumn = { key: string; char: string; isDigit: boolean; place: number };
export type OdometerTrack = { value: number; turns: Record<string, number> };

function isAsciiDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

/** One column per character, keyed by place value so the units wheel stays the units wheel. */
export function toColumns(parts: ReadonlyArray<Intl.NumberFormatPart>): OdometerColumn[] {
  const integerDigits = parts.filter((part) => part.type === "integer").reduce((sum, part) => sum + part.value.length, 0);
  const seen: Record<string, number> = {};
  let place = integerDigits;
  let fraction = 0;

  return parts.flatMap((part) =>
    Array.from(part.value, (char): OdometerColumn => {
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

/** The turns for a new value, carried on from the track the wheels are on now. */
export function advanceTrack(track: OdometerTrack | null, columns: ReadonlyArray<OdometerColumn>, value: number): OdometerTrack {
  const turns: Record<string, number> = {};
  for (const column of columns) {
    if (!column.isDigit) continue;
    turns[column.key] = nextTurn(track?.turns[column.key], Number(column.char), value >= (track?.value ?? value));
  }
  return { value, turns };
}
