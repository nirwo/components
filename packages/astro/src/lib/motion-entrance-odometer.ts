/** Ten digits and the zero again, so a wheel can turn from 9 to 0 without running backwards. */
export const WHEEL_FACES = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"] as const;

export interface OdometerColumn {
  key: string;
  char: string;
  isDigit: boolean;
  /** 0 for units and fraction digits, 1 for tens, and so on. */
  place: number;
}

function isAsciiDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

/**
 * One column per character of a formatted number, keyed by place value. Ported from
 * `toColumns` in @prism/html's motion-entrance-2.js, which does not export it; the behaviour
 * rebuilds the same columns from `data-pz-value` when it starts.
 */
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
