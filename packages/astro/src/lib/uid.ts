let lastId = 0;

/**
 * Returns an id for pairing a control with its label or panel (`for`, `aria-controls`,
 * `aria-labelledby`). Unique across every component rendered in the same build or server run,
 * so authors never write these ids by hand.
 */
export function uid(prefix: string): string {
  lastId += 1;
  return `${prefix}-${lastId}`;
}
