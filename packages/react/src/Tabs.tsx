"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

import { cx } from "./cx";

export type TabItem = { id: string; label: string; content: ReactNode; isDisabled?: boolean };

export type TabsProps = {
  /** Accessible name for the tab list, e.g. "Episode sections". */
  label: string;
  items: ReadonlyArray<TabItem>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
};

type IndicatorBox = { offset: number; size: number };

/** Index of the next enabled tab in the given direction, wrapping around. */
function stepIndex(items: ReadonlyArray<TabItem>, from: number, delta: number): number {
  for (let offset = 1; offset <= items.length; offset += 1) {
    const index = (from + delta * offset + items.length * offset) % items.length;
    if (!items[index]?.isDisabled) return index;
  }
  return from;
}

/** Which tab a key press should move to, or -1 when the key is not a navigation key. */
function targetIndex(event: KeyboardEvent<HTMLElement>, items: ReadonlyArray<TabItem>, from: number): number {
  const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
  const forward = isRtl ? "ArrowLeft" : "ArrowRight";
  const backward = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === forward) return stepIndex(items, from, 1);
  if (event.key === backward) return stepIndex(items, from, -1);
  if (event.key === "Home") return stepIndex(items, -1, 1);
  if (event.key === "End") return stepIndex(items, items.length, -1);
  return -1;
}

/** Follows the selected tab's position so the indicator can slide to it. */
function useIndicator(selectedId: string | undefined, layoutKey: string) {
  const listRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<IndicatorBox | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      setBox(tab ? { offset: tab.offsetLeft, size: tab.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [selectedId, layoutKey]);

  return { listRef, box };
}

/** Switch between sibling panels of content. Arrow keys, Home and End move between tabs. */
export function Tabs({ label, items, value, defaultValue, onValueChange, className }: TabsProps) {
  const baseId = useId();
  const [inner, setInner] = useState(defaultValue);
  const chosenId = value ?? inner;
  const isSelectable = items.some((item) => item.id === chosenId && !item.isDisabled);
  // Falls back to the first enabled tab when the chosen one is missing, removed or disabled.
  const selectedId = isSelectable ? chosenId : items.find((item) => !item.isDisabled)?.id;
  // Changes whenever a tab is added, removed or relabelled, all of which can move the indicator.
  const layoutKey = items.map((item) => `${item.id}:${item.label}`).join("\n");
  const { listRef, box } = useIndicator(selectedId, layoutKey);
  const indicatorVars = box ? ({ "--pz-x": `${box.offset}px`, "--pz-w": `${box.size}px` } as CSSProperties) : undefined;

  const select = (id: string) => {
    setInner(id);
    onValueChange?.(id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = items.findIndex((item) => item.id === selectedId);
    const next = items[targetIndex(event, items, from)];
    if (!next) return;
    event.preventDefault();
    select(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  };

  return (
    <div className={cx("pz-tabs", className)}>
      <div ref={listRef} role="tablist" aria-label={label} className="pz-tabs__list" onKeyDown={onKeyDown}>
        {box ? <span className="pz-tabs__indicator" style={indicatorVars} aria-hidden="true" /> : null}
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${item.id}`}
            className="pz-tabs__tab"
            aria-selected={item.id === selectedId}
            aria-controls={`${baseId}-panel-${item.id}`}
            tabIndex={item.id === selectedId ? 0 : -1}
            disabled={item.isDisabled}
            onClick={() => select(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          className="pz-tabs__panel"
          aria-labelledby={`${baseId}-tab-${item.id}`}
          tabIndex={0}
          hidden={item.id !== selectedId}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
