/**
 * Fills a label template such as "Go to slide {position}" or "{position} of {total}", the way
 * the carousel behaviour in @prism/html fills the same templates for dots it adds later.
 */
export function fillLabel(template: string, position: number, total: number): string {
  return template.replace("{position}", String(position)).replace("{total}", String(total));
}
