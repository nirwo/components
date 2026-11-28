import { headingTag } from "./heading";
import type { HeadingLevel, HeadingTag } from "./heading";

const MAX_HEADING_LEVEL = 6;

/** Tag for the headings inside a section: one level below the section's own, never past h6. */
export function subHeadingTag(level: HeadingLevel): HeadingTag {
  return headingTag(Math.min(level + 1, MAX_HEADING_LEVEL) as HeadingLevel);
}
