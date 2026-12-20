"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

const swatches = [
  { name: "Copper", value: "#b5522a" },
  { name: "Moss", value: "#1f6a4e" },
  { name: "Ink", value: "#1d1a16" },
  { name: "Clay", value: "#8a6a3b" },
  { name: "Sea", value: "#1f4e78" },
  { name: "Paper", value: "#f3efe6" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

export type SwatchPickerProps = {
  initial?: string;
};

/** A short palette plus a custom color. */
export function SwatchPicker({ initial = "#b5522a" }: SwatchPickerProps) {
  const customId = useId();
  const radioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timerRef = useRef<number | null>(null);
  const [color, setColor] = useState(initial);
  const [copied, setCopied] = useState(false);
  const named = swatches.find((item) => item.value.toLowerCase() === color.toLowerCase());
  const selectedIndex = Math.max(0, swatches.findIndex((item) => item.value.toLowerCase() === color.toLowerCase()));

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function copyHex() {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className={shell} aria-label="Swatch picker">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/swatch-picker.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Swatch picker</h3>
        </div>
        <p className="font-serif text-lg tabular-nums">{color.toUpperCase()}</p>
      </div>
      <div role="radiogroup" aria-label="Palette" className="mt-3 flex flex-wrap gap-2">
        {swatches.map((swatch, index) => {
          const active = swatch.value.toLowerCase() === color.toLowerCase();
          return (
            <button
              key={swatch.name}
              ref={(el) => {
                radioRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={swatch.name}
              tabIndex={active || (!named && index === selectedIndex) ? 0 : -1}
              onClick={() => setColor(swatch.value)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowDown" && event.key !== "ArrowLeft" && event.key !== "ArrowUp") {
                  return;
                }
                event.preventDefault();
                const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                const next = (index + delta + swatches.length) % swatches.length;
                setColor(swatches[next].value);
                radioRefs.current[next]?.focus();
              }}
              className={`h-9 w-9 rounded-full border border-[#1d1a16]/25 transition hover:scale-105 active:scale-95 dark:border-[#f4efe6]/20 ${focusRing} ${
                active ? "ring-2 ring-[#1d1a16] ring-offset-2 ring-offset-[#fffcf6] dark:ring-[#f4efe6] dark:ring-offset-[#1d1b17]" : ""
              }`}
              style={{ backgroundColor: swatch.value }}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <label htmlFor={customId} className={`text-xs ${quiet}`}>
          Custom
          <input
            id={customId}
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className={`ml-2 h-8 w-10 cursor-pointer rounded border border-[#e4dcd0] bg-transparent dark:border-[#34302a] ${focusRing}`}
          />
        </label>
        <button
          type="button"
          onClick={copyHex}
          className={`rounded px-1.5 py-0.5 text-xs font-medium underline-offset-2 transition hover:underline active:scale-95 ${focusRing}`}
        >
          {copied ? "Copied" : "Copy hex"}
        </button>
      </div>
      <p className={`mt-2 text-xs ${quiet}`} aria-live="polite">
        {copied ? `Copied ${color.toUpperCase()}` : named ? named.name : "Custom mix"}
      </p>
    </section>
  );
}
