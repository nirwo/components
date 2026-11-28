/** Characters that would end a declaration and start another inside a style attribute. */
const ENDS_DECLARATION = /[;{}]/;

/**
 * Returns the number when it is finite, and stops the build otherwise. Data from a CMS or a
 * failed parse can be NaN, which would otherwise print as "NaN%" and an invalid aria value.
 */
export function finite(name: string, value: number): number {
  if (!Number.isFinite(value)) throw new Error(`Prism: ${name} must be a finite number, got ${value}.`);
  return value;
}

/**
 * Returns a CSS value that is about to be written into a style attribute, and stops the build
 * when it could add declarations of its own.
 */
export function cssValue(name: string, value: string): string {
  if (ENDS_DECLARATION.test(value)) throw new Error(`Prism: ${name} must be a single CSS value, got "${value}".`);
  return value;
}
