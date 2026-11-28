export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingTag = `h${HeadingLevel}`;

const LOWEST_LEVEL = 1;
const HIGHEST_LEVEL = 6;

/** Turns a `headingLevel` prop into a tag name, e.g. 2 into "h2". Use it as `<Tag>` in the template. */
export function headingTag(level: HeadingLevel): HeadingTag {
  if (!Number.isInteger(level) || level < LOWEST_LEVEL || level > HIGHEST_LEVEL) {
    throw new Error(`Prism: headingLevel must be a whole number from ${LOWEST_LEVEL} to ${HIGHEST_LEVEL}, got ${level}.`);
  }
  return `h${level}`;
}
