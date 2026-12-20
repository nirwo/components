"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const ratios = [
  { id: "square", label: "1:1", value: "1 / 1", wide: true },
  { id: "portrait", label: "4:5", value: "4 / 5", wide: false },
  { id: "landscape", label: "16:9", value: "16 / 9", wide: true },
  { id: "story", label: "9:16", value: "9 / 16", wide: false },
] as const;

type RatioId = (typeof ratios)[number]["id"];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type RatioFrameProps = {
  initial?: RatioId;
};

/** Pick a frame and watch the stage reshape. */
export function RatioFrame({ initial = "landscape" }: RatioFrameProps) {
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [current, setCurrent] = useState<RatioId>(initial);
  const ratio = ratios.find((item) => item.id === current) ?? ratios[2];

  return (
    <section className={shell} aria-label="Ratio frame">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/ratio-frame.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Ratio frame</h3>
        </div>
        <p className={`text-xs ${quiet}`}>{ratio.label}</p>
      </div>
      <div className="mt-3 flex h-36 items-center justify-center rounded-xl bg-[#efeae0] dark:bg-[#2a2723]">
        <div
          className="flex max-h-full max-w-full items-center justify-center rounded-lg border border-[#b5522a] bg-[#fffcf6] font-serif text-sm tabular-nums transition-[width,height] duration-200 dark:border-[#e7a36f] dark:bg-[#1d1b17]"
          style={
            ratio.wide
              ? { width: "88%", aspectRatio: ratio.value }
              : { height: "88%", aspectRatio: ratio.value }
          }
        >
          {ratio.label}
        </div>
      </div>
      <div role="radiogroup" aria-label="Aspect ratio" className="mt-3 grid grid-cols-4 gap-1.5">
        {ratios.map((item, index) => {
          const active = item.id === current;
          return (
            <button
              key={item.id}
              ref={(el) => {
                radioRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setCurrent(item.id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowDown" && event.key !== "ArrowLeft" && event.key !== "ArrowUp") {
                  return;
                }
                event.preventDefault();
                const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                const next = (index + delta + ratios.length) % ratios.length;
                setCurrent(ratios[next].id);
                radioRefs.current[next]?.focus();
              }}
              className={`rounded-full px-2 py-1.5 text-xs font-medium transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17] ${
                active
                  ? "bg-[#1d1a16] text-[#f4efe6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "bg-[#efeae0] hover:bg-[#e5ded0] dark:bg-[#2a2723] dark:hover:bg-[#35312c]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
