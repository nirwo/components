export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingTag = `h${HeadingLevel}`;

/** Turns a `headingLevel` prop into a tag name for `<component :is>`, e.g. 2 into "h2". */
export function headingTag(level: HeadingLevel): HeadingTag {
  return `h${level}`;
}
