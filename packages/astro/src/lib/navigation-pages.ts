// Ported from packages/html/src/navigation-2.js, where pageEntries is not exported.
export const FIRST_PAGE = 1;
export const GAP = "gap";
/** A hole of exactly one page is shown as that page, since an ellipsis would take the same room. */
const SINGLE_PAGE_HOLE = 2;

export type PageEntry = number | typeof GAP;

/** First, last and the pages around the current one, with gaps where pages are left out. */
export function pageEntries(count: number, current: number, siblingCount: number): PageEntry[] {
  const shown = new Set<number>([FIRST_PAGE, count]);
  for (let page = current - siblingCount; page <= current + siblingCount; page += 1) {
    if (page >= FIRST_PAGE && page <= count) shown.add(page);
  }
  const entries: PageEntry[] = [];
  let previous = 0;
  for (const page of [...shown].sort((a, b) => a - b)) {
    const hole = page - previous;
    if (hole === SINGLE_PAGE_HOLE) entries.push(previous + 1);
    if (hole > SINGLE_PAGE_HOLE) entries.push(GAP);
    entries.push(page);
    previous = page;
  }
  return entries;
}
