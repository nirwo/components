// Copied from packages/react/src/Dock.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useRef } from "react";
import type { PointerEvent, ReactNode } from "react";

import { cx } from "./cx";

const REACH_PX = 110;
const MAX_GROWTH = 0.4;

export type DockItem = { id: string; label: string; icon: ReactNode };

export type DockProps = {
  /** Accessible name for the bar, e.g. "Workspace". */
  label: string;
  items: ReadonlyArray<DockItem>;
  activeId?: string;
  onSelect?: (id: string) => void;
  className?: string;
};

/** Icon bar whose items grow as the pointer nears them. */
export function Dock({ label, items, activeId, onSelect, className }: DockProps) {
  const ref = useRef<HTMLElement>(null);

  const setScales = (pointerX: number | null) => {
    ref.current?.querySelectorAll<HTMLElement>(".pz-dock__item").forEach((item) => {
      if (pointerX === null) {
        item.style.removeProperty("--pz-scale");
        return;
      }
      const box = item.getBoundingClientRect();
      const distance = Math.abs(pointerX - (box.left + box.width / 2));
      const nearness = Math.max(0, 1 - distance / REACH_PX);
      item.style.setProperty("--pz-scale", String(1 + MAX_GROWTH * nearness));
    });
  };

  return (
    <nav
      ref={ref}
      aria-label={label}
      className={cx("pz-dock", className)}
      onPointerMove={(event: PointerEvent) => setScales(event.clientX)}
      onPointerLeave={() => setScales(null)}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="pz-dock__item"
          aria-label={item.label}
          aria-current={item.id === activeId ? "true" : undefined}
          onClick={() => onSelect?.(item.id)}
        >
          <span className="pz-dock__tip" aria-hidden="true">
            {item.label}
          </span>
          {item.icon}
        </button>
      ))}
    </nav>
  );
}
