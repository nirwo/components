"use client";

import Image from "next/image";
import { useId, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

const thumb =
  "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent focus-visible:z-20 focus-visible:outline-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#fffcf6] [&::-webkit-slider-thumb]:bg-[#b5522a] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:active:scale-95 [&::-webkit-slider-thumb]:active:cursor-grabbing [&:focus-visible::-webkit-slider-thumb]:ring-2 [&:focus-visible::-webkit-slider-thumb]:ring-[#b5522a] [&:focus-visible::-webkit-slider-thumb]:ring-offset-2 [&:focus-visible::-webkit-slider-thumb]:ring-offset-[#fffcf6] dark:[&::-webkit-slider-thumb]:border-[#1d1b17] dark:[&::-webkit-slider-thumb]:bg-[#e7a36f] dark:[&:focus-visible::-webkit-slider-thumb]:ring-[#e7a36f] dark:[&:focus-visible::-webkit-slider-thumb]:ring-offset-[#1d1b17] [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#fffcf6] [&::-moz-range-thumb]:bg-[#b5522a] [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-110 [&::-moz-range-thumb]:active:scale-95 [&::-moz-range-thumb]:active:cursor-grabbing [&:focus-visible::-moz-range-thumb]:ring-2 [&:focus-visible::-moz-range-thumb]:ring-[#b5522a] [&:focus-visible::-moz-range-thumb]:ring-offset-2 [&:focus-visible::-moz-range-thumb]:ring-offset-[#fffcf6] dark:[&::-moz-range-thumb]:border-[#1d1b17] dark:[&::-moz-range-thumb]:bg-[#e7a36f] dark:[&:focus-visible::-moz-range-thumb]:ring-[#e7a36f] dark:[&:focus-visible::-moz-range-thumb]:ring-offset-[#1d1b17]";

export type DualRangeProps = {
  min?: number;
  max?: number;
  step?: number;
  initialLow?: number;
  initialHigh?: number;
  unit?: string;
  label?: string;
};

/** A low and a high thumb on one track. */
export function DualRange({
  min = 0,
  max = 400,
  step = 10,
  initialLow = 80,
  initialHigh = 240,
  unit = "ms",
  label = "Latency budget",
}: DualRangeProps) {
  const lowId = useId();
  const highId = useId();
  const [low, setLow] = useState(initialLow);
  const [high, setHigh] = useState(initialHigh);
  const span = max - min || 1;
  const left = ((low - min) / span) * 100;
  const right = ((high - min) / span) * 100;

  return (
    <section className={shell} aria-label="Dual range">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/dual-range.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Dual range</h3>
        </div>
        <p className="font-serif text-lg tabular-nums">
          {low}–{high}
          <span className={`ml-1 font-sans text-xs ${quiet}`}>{unit}</span>
        </p>
      </div>
      <p className={`mt-1 text-xs ${quiet}`}>{label}</p>
      <div className="relative mt-4 h-8">
        <div className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-[#efeae0] dark:bg-[#2a2723]" />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#b5522a] dark:bg-[#e7a36f]"
          style={{ left: `${left}%`, width: `${Math.max(0, right - left)}%` }}
        />
        <label htmlFor={lowId} className="sr-only">
          Low end
        </label>
        <input
          id={lowId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          onChange={(event) => setLow(Math.min(Number(event.target.value), high - step))}
          className={`${thumb} ${left > 85 ? "z-10" : ""}`}
        />
        <label htmlFor={highId} className="sr-only">
          High end
        </label>
        <input
          id={highId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          onChange={(event) => setHigh(Math.max(Number(event.target.value), low + step))}
          className={thumb}
        />
      </div>
      <p className={`text-xs ${quiet}`}>Drag either thumb. Arrow keys work when a thumb is focused.</p>
    </section>
  );
}
