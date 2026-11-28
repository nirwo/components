export type SplitMode = "word" | "char" | "line";

export interface SplitWord {
  text: string;
  /** Place of the word's first piece in the sequence. */
  start: number;
  /** The word's characters, one per piece when splitting by character. */
  chars: string[];
}

/** Splits a word into what a reader sees as characters, so an emoji or an accented letter stays whole. */
function toChars(word: string): string[] {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (part) => part.segment);
}

/**
 * The words of a SplitText headline with the index each one's pieces start at, counted per
 * character for `char` and per word otherwise. Same result as `splitText` in @prism/html.
 */
export function splitWords(text: string, by: SplitMode): SplitWord[] {
  let start = 0;
  return text
    .trim()
    .split(/\s+/)
    .map((word) => {
      const chars = toChars(word);
      const placed = { text: word, start, chars };
      start += by === "char" ? chars.length : 1;
      return placed;
    });
}
