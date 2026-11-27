"use client";

import { useId, useState } from "react";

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

export type SwatchPickerProps = {
  initial?: string;
};

/** A short palette plus a custom color. */
export function SwatchPicker({ initial = "#b5522a" }: SwatchPickerProps) {
  const customId = useId();
  const [color, setColor] = useState(initial);
  const [copied, setCopied] = useState(false);
  const named = swatches.find((item) => item.value.toLowerCase() === color.toLowerCase());

  async function copyHex() {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className={shell} aria-label="Swatch picker">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium tracking-tight">Swatch picker</h3>
        <p className="font-serif text-lg tabular-nums">{color.toUpperCase()}</p>
      </div>
      <div role="radiogroup" aria-label="Palette" className="mt-3 flex flex-wrap gap-2">
        {swatches.map((swatch) => {
          const active = swatch.value.toLowerCase() === color.toLowerCase();
          return (
            <button
              key={swatch.name}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={swatch.name}
              onClick={() => setColor(swatch.value)}
              className={`h-9 w-9 rounded-full border border-[#1d1a16]/10 ${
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
            className="ml-2 h-8 w-10 cursor-pointer rounded border border-[#e4dcd0] bg-transparent dark:border-[#34302a]"
          />
        </label>
        <button type="button" onClick={copyHex} className="text-xs font-medium underline-offset-2 hover:underline">
          {copied ? "Copied" : "Copy hex"}
        </button>
      </div>
      <p className={`mt-2 text-xs ${quiet}`}>{named ? named.name : "Custom mix"}</p>
    </section>
  );
}
