"use client";

import Image from "next/image";
import { useState } from "react";

const seed = [
  { id: "noted", label: "Noted", count: 12 },
  { id: "sharp", label: "Sharp", count: 7 },
  { id: "warm", label: "Warm", count: 4 },
  { id: "ask", label: "Ask", count: 2 },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type ReactionStripProps = {
  items?: Array<{ id: string; label: string; count: number }>;
};

/** Lightweight responses with counts. */
export function ReactionStrip({ items = seed }: ReactionStripProps) {
  const [rows, setRows] = useState(items.map((item) => ({ ...item, mine: false })));

  return (
    <section className={shell} aria-label="Reaction strip">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/reaction-strip.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Reaction strip</h3>
        </div>
        <p className={`text-xs ${quiet}`}>On the cedar note</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            aria-pressed={row.mine}
            onClick={() =>
              setRows((prev) =>
                prev.map((item) =>
                  item.id === row.id
                    ? { ...item, mine: !item.mine, count: item.count + (item.mine ? -1 : 1) }
                    : item,
                ),
              )
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17] ${
              row.mine
                ? "border-[#b5522a] bg-[#f8efe8] hover:bg-[#f2e4d8] dark:border-[#e7a36f] dark:bg-[#2a211b] dark:hover:bg-[#352a23]"
                : "border-[#e4dcd0] hover:border-[#b5522a]/50 hover:bg-[#efeae0]/60 dark:border-[#34302a] dark:hover:border-[#e7a36f]/50 dark:hover:bg-[#2a2723]/60"
            }`}
          >
            <span>{row.label}</span>
            <span className="font-serif tabular-nums">{row.count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
