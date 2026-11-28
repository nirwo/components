"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent, ToggleEvent } from "react";

import { Button } from "./Button";
import { cx } from "./cx";

export type MenuItem = { id: string; label: string; isDisabled?: boolean; isDanger?: boolean };

export type MenuProps = {
  /** Text on the button that opens the menu. */
  label: string;
  items: ReadonlyArray<MenuItem>;
  onSelect?: (id: string) => void;
  className?: string;
};

const ITEM_SELECTOR = '[role="menuitem"]';

/** Index to focus for a navigation key, or -1 when the key is not one. */
function nextItemIndex(key: string, from: number, total: number): number {
  if (key === "ArrowDown") return (from + 1) % total;
  if (key === "ArrowUp") return (from - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

/** A button that opens a short list of actions. Arrow keys move, Escape closes and returns focus. */
export function Menu({ label, items, onSelect, className }: MenuProps) {
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const listId = `${baseId}-list`;
  const listRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const itemNodes = () => Array.from(listRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

  const close = () => {
    listRef.current?.hidePopover();
    document.getElementById(triggerId)?.focus();
  };

  /** An open popover no longer follows its trigger in the page, so its place is measured as page coordinates. */
  const onBeforeToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const trigger = document.getElementById(triggerId);
    if (event.newState !== "open" || !trigger) return;
    const rect = trigger.getBoundingClientRect();
    const isRtl = getComputedStyle(trigger).direction === "rtl";
    const fromRight = document.documentElement.clientWidth - rect.right - window.scrollX;
    const list = event.currentTarget;
    list.style.setProperty("--pz-menu-top", `${rect.bottom + window.scrollY}px`);
    list.style.setProperty("--pz-menu-left", isRtl ? "auto" : `${rect.left + window.scrollX}px`);
    list.style.setProperty("--pz-menu-right", isRtl ? `${fromRight}px` : "auto");
  };

  const onToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const isNowOpen = event.newState === "open";
    setIsOpen(isNowOpen);
    if (isNowOpen) itemNodes()[0]?.focus();
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      close();
      return;
    }
    const nodes = itemNodes();
    const from = nodes.findIndex((node) => node === document.activeElement);
    const target = nodes[nextItemIndex(event.key, from, nodes.length)];
    if (!target) return;
    event.preventDefault();
    target.focus();
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    listRef.current?.showPopover();
  };

  const choose = (item: MenuItem) => {
    if (item.isDisabled) return;
    close();
    onSelect?.(item.id);
  };

  return (
    <div className={cx("pz-menu", className)}>
      <Button
        id={triggerId}
        variant="quiet"
        popoverTarget={listId}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={listId}
        onKeyDown={onTriggerKeyDown}
      >
        {label}
        <span className="pz-menu__chevron" aria-hidden="true" />
      </Button>
      <div
        ref={listRef}
        id={listId}
        popover="auto"
        role="menu"
        aria-labelledby={triggerId}
        className="pz-menu__list"
        onBeforeToggle={onBeforeToggle}
        onToggle={onToggle}
        onKeyDown={onListKeyDown}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className="pz-menu__item"
            aria-disabled={item.isDisabled ? true : undefined}
            data-danger={item.isDanger ? "" : undefined}
            onClick={() => choose(item)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
