"use client";

import Image from "next/image";
import { useState } from "react";

const defaults = [
  { id: "alerts", name: "Alerts", detail: "Ping when a lane fails", on: true },
  { id: "digest", name: "Weekly digest", detail: "Monday note to the lane", on: true },
  { id: "sound", name: "Sound", detail: "A soft click on publish", on: false },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type PillSwitchProps = {
  items?: Array<{ id: string; name: string; detail: string; on: boolean }>;
};

/** Independent on and off switches. */
export function PillSwitch({ items = defaults }: PillSwitchProps) {
  const [state, setState] = useState(items);

  return (
    <section className={shell} aria-label="Pill switches">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/pill-switch.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Pill switch</h3>
      </div>
      <ul className="mt-2 divide-y divide-[#e4dcd0] dark:divide-[#34302a]">
        {state.map((item) => (
          <li key={item.id} className="py-2">
            <button
              type="button"
              role="switch"
              aria-checked={item.on}
              onClick={() =>
                setState((prev) => prev.map((row) => (row.id === item.id ? { ...row, on: !row.on } : row)))
              }
              className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-center justify-between gap-3 rounded-xl px-1.5 py-1 text-left transition hover:bg-[#efeae0]/50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:hover:bg-[#2a2723]/50 dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]"
            >
              <span>
                <span className="block text-sm font-medium">{item.name}</span>
                <span className={`block text-xs ${quiet}`}>{item.detail}</span>
              </span>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  item.on ? "bg-[#1f6a4e] dark:bg-[#8fd0b4]" : "bg-[#e4dcd0] dark:bg-[#34302a]"
                }`}
                aria-hidden="true"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform dark:bg-[#1d1a16] ${
                    item.on ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
