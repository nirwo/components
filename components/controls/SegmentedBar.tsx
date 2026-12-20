"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const options = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
] as const;

type OptionId = (typeof options)[number]["id"];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

const copy: Record<OptionId, string> = {
  day: "Hourly totals for the cedar lane.",
  week: "Seven days, Monday through Sunday.",
  month: "The current billing month.",
  year: "Twelve months, rolled up.",
};

export type SegmentedBarProps = {
  initial?: OptionId;
};

/** One choice among day, week, month, and year. */
export function SegmentedBar({ initial = "week" }: SegmentedBarProps) {
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selected, setSelected] = useState<OptionId>(initial);
  const index = Math.max(0, options.findIndex((item) => item.id === selected));

  return (
    <section className={shell} aria-label="Segmented bar">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/segmented-bar.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Segmented bar</h3>
      </div>
      <div role="radiogroup" aria-label="Time range" className="relative mt-3 grid grid-cols-4 rounded-full bg-[#efeae0] p-1 dark:bg-[#2a2723]">
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 rounded-full bg-[#fffcf6] shadow-sm transition-[left] duration-200 dark:bg-[#1d1b17]"
          style={{
            width: "calc((100% - 8px) / 4)",
            left: `calc(4px + ${index} * (100% - 8px) / 4)`,
          }}
        />
        {options.map((item, idx) => {
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              ref={(el) => {
                radioRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setSelected(item.id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowDown" && event.key !== "ArrowLeft" && event.key !== "ArrowUp") {
                  return;
                }
                event.preventDefault();
                const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                const next = (idx + delta + options.length) % options.length;
                setSelected(options[next].id);
                radioRefs.current[next]?.focus();
              }}
              className={`relative z-10 rounded-full px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efeae0] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#2a2723] ${
                active
                  ? "text-[#1d1a16] dark:text-[#f4efe6]"
                  : `${quiet} hover:text-[#1d1a16] dark:hover:text-[#f4efe6]`
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <p className={`mt-3 text-sm ${quiet}`}>{copy[selected]}</p>
    </section>
  );
}
