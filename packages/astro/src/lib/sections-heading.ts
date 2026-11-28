import { headingTag } from "./heading";
import type { HeadingLevel, HeadingTag } from "./heading";

const HIGHEST_LEVEL = 6;

/** Tag for headings inside a section (feature names, plan names, questions): one level below its title. */
export function subheadingTag(level: HeadingLevel): HeadingTag {
  return headingTag(Math.min(level + 1, HIGHEST_LEVEL) as HeadingLevel);
}
