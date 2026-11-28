// Copied from packages/react/src/AnimatedList.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

import { cx } from "./cx";
import { handOffFocus, holdAt, holdForEnter, pin, readBox, release, unpin } from "./motion/flip";
import { prefersReducedMotion } from "./motion/usePrefersReducedMotion";
import type { Box } from "./motion/flip";

/** A little longer than `--pz-duration-fast`, the length of the exit. */
const EXIT_MS = 200;

export type AnimatedListProps<T> = {
  items: ReadonlyArray<T>;
  /** A stable id for each item. Motion follows the id, not the position. */
  getKey: (item: T) => string;
  /** Draws one item. Its result is placed inside the list item element. */
  renderItem: (item: T, index: number) => ReactNode;
  /** `ol` when the order carries meaning (a queue, a ranking), `ul` otherwise. */
  as?: "ul" | "ol";
  /** Accessible name for the list. */
  label?: string;
  className?: string;
  itemClassName?: string;
};

type Entry<T> = { key: string; item: T; isLeaving: boolean };
type Memory<T> = { items: ReadonlyArray<T>; entries: ReadonlyArray<Entry<T>> };

/** The new items in order, with removed ones kept just after the neighbour they used to follow. */
function mergeEntries<T>(previous: ReadonlyArray<Entry<T>>, items: ReadonlyArray<T>, getKey: (item: T) => string) {
  const next = items.map((item): Entry<T> => ({ key: getKey(item), item, isLeaving: false }));
  const staying = new Set(next.map((entry) => entry.key));
  const gone = new Map<string | null, Entry<T>[]>();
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
function readBoxes(list: HTMLElement): Map<string, Box> {
  return new Map(itemsOf(list).filter(isStaying).map((element) => [element.dataset.key ?? "", readBox(element)]));
}

/** Runs one FLIP pass over the list's children and returns where the staying ones now sit. */
function playFlip(list: HTMLElement, previous: ReadonlyMap<string, Box>, isAnimated: boolean): Map<string, Box> {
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

function hold(element: HTMLElement, previous: ReadonlyMap<string, Box>, boxes: ReadonlyMap<string, Box>): boolean {
  const key = element.dataset.key ?? "";
  const from = previous.get(key);
  const to = boxes.get(key);
  if (from && to) return holdAt(element, from, to);
  holdForEnter(element);
  return true;
}

/** Drops each leaving entry once its exit has had time to finish. */
function useExitCleanup<T>(entries: ReadonlyArray<Entry<T>>, remove: (key: string) => void) {
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    for (const entry of entries) {
      if (entry.isLeaving && !pending.has(entry.key)) {
        const timer = setTimeout(() => {
          pending.delete(entry.key);
          remove(entry.key);
        }, EXIT_MS);
        pending.set(entry.key, timer);
      }
      if (!entry.isLeaving && pending.has(entry.key)) {
        clearTimeout(pending.get(entry.key));
        pending.delete(entry.key);
      }
    }
  }, [entries, remove]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);
}

/** Plays the FLIP each time the entries change, from where the items really were just before. */
function useFlip(listRef: RefObject<HTMLElement | null>, entries: ReadonlyArray<unknown>) {
  const boxes = useRef<Map<string, Box> | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const isAnimated = boxes.current !== null && !prefersReducedMotion();
    boxes.current = playFlip(list, boxes.current ?? new Map(), isAnimated);
  }, [listRef, entries]);

  // A resize or reflow moves items without changing the entries, so the remembered places are
  // measured again whenever the list or one of its items changes size.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      boxes.current = readBoxes(list);
    });
    observer.observe(list);
    for (const item of list.children) observer.observe(item);
    return () => observer.disconnect();
  }, [listRef, entries]);
}

/**
 * A list whose items glide to their new places when the array changes, and enter and leave
 * gracefully. DOM order always matches the array, so focus and reading order stay true.
 */
export function AnimatedList<T>({ items, getKey, renderItem, as: Tag = "ul", label, className, itemClassName }: AnimatedListProps<T>) {
  const listRef = useRef<HTMLUListElement & HTMLOListElement>(null);
  const [memory, setMemory] = useState<Memory<T>>(() => ({ items, entries: mergeEntries([], items, getKey) }));

  if (memory.items !== items) setMemory({ items, entries: mergeEntries(memory.entries, items, getKey) });

  const [remove] = useState(() => (key: string) => {
    setMemory((current) => ({
      ...current,
      entries: current.entries.filter((entry) => !(entry.isLeaving && entry.key === key)),
    }));
  });
  useExitCleanup(memory.entries, remove);

  useFlip(listRef, memory.entries);

  let position = -1;

  return (
    <Tag ref={listRef} className={cx("pz-alist", className)} aria-label={label} tabIndex={-1}>
      {memory.entries.map((entry) => {
        if (!entry.isLeaving) position += 1;
        return (
          <li
            key={entry.key}
            className={cx("pz-alist__item", itemClassName)}
            data-key={entry.key}
            data-leaving={entry.isLeaving ? "" : undefined}
            aria-hidden={entry.isLeaving ? true : undefined}
          >
            {renderItem(entry.item, Math.max(position, 0))}
          </li>
        );
      })}
    </Tag>
  );
}
