// Ported from packages/react/src/OtpInput.tsx: the html module keeps this private.

const NOT_DIGIT = /\D/g;
const NOT_ALPHANUMERIC = /[^a-z0-9]/gi;

interface CodeShape {
  length: number;
  isAlphanumeric: boolean;
}

/** Drops the characters a code cannot hold, upper-cases the rest and cuts it to `length`. */
export function cleanCode(text: string, { length, isAlphanumeric }: CodeShape): string {
  return text
    .replace(isAlphanumeric ? NOT_ALPHANUMERIC : NOT_DIGIT, "")
    .toUpperCase()
    .slice(0, length);
}
