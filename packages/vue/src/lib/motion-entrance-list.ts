/** Helpers for `AnimatedList`: which entries to draw, and one FLIP pass over the drawn items. */
import { handOffFocus, holdAt, holdForEnter, pin, readBox, release, unpin } from "../composables/flip";
import type { Box } from "../composables/flip";

export type ListEntry<T> = { key: string; item: T; isLeaving: boolean };

/** The new items in order, with removed ones kept just after the neighbour they used to follow. */
export function mergeEntries<T>(previous: ReadonlyArray<ListEntry<T>>, items: ReadonlyArray<T>, getKey: (item: T) => string) {
  const next = items.map((item): ListEntry<T> => ({ key: getKey(item), item, isLeaving: false }));
  const staying = new Set(next.map((entry) => entry.key));
  const gone = new Map<string | null, ListEntry<T>[]>();
  let anchor: string | null = null;
  for (const entry of previous) {
    if (staying.has(entry.key)) anchor = entry.key;
    else gone.set(anchor, [...(gone.get(anchor) ?? []), { ...entry, isLeaving: true }]);
  }
  return [...(gone.get(null) ?? []), ...next.flatMap((entry) => [entry, ...(gone.get(entry.key) ?? [])])];
}

function itemsOf(list: HTMLElement): HTMLElement[] {
  return Array.from(list.children).filter((node): node is HTMLElement => node instanceof HTMLElement);
}

function isStaying(element: HTMLElement): boolean {
  return element.dataset.leaving === undefined;
}

/** Where each staying item sits in the list right now. */
export function readBoxes(list: HTMLElement): Map<string, Box> {
  return new Map(itemsOf(list).filter(isStaying).map((element) => [element.dataset.key ?? "", readBox(element)]));
}

function hold(element: HTMLElement, previous: ReadonlyMap<string, Box>, boxes: ReadonlyMap<string, Box>): boolean {
  const key = element.dataset.key ?? "";
  const from = previous.get(key);
  const to = boxes.get(key);
  if (from && to) return holdAt(element, from, to);
  holdForEnter(element);
  return true;
}

/** Runs one FLIP pass over the list's children and returns where the staying ones now sit. */
export function playFlip(list: HTMLElement, previous: ReadonlyMap<string, Box>, isAnimated: boolean): Map<string, Box> {
  const elements = itemsOf(list);
  const staying = elements.filter(isStaying);
  for (const element of elements) {
    if (isStaying(element)) continue;
    handOffFocus(element, list);
    element.inert = true;
    pin(element, previous.get(element.dataset.key ?? ""));
  }
  for (const element of staying) {
    element.inert = false;
    unpin(element);
  }
  const boxes = readBoxes(list);
  if (isAnimated) release(list, staying.filter((element) => hold(element, previous, boxes)));
  return boxes;
}
