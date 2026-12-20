"use client";

import Image from "next/image";
import { useId, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

const rangeClass =
  "h-6 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[#efeae0] dark:[&::-webkit-slider-runnable-track]:bg-[#2a2723] [&::-webkit-slider-thumb]:mt-[-6px] [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#fffcf6] [&::-webkit-slider-thumb]:bg-[#b5522a] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-webkit-slider-thumb]:active:scale-95 [&:focus-visible::-webkit-slider-thumb]:ring-2 [&:focus-visible::-webkit-slider-thumb]:ring-[#b5522a] [&:focus-visible::-webkit-slider-thumb]:ring-offset-2 [&:focus-visible::-webkit-slider-thumb]:ring-offset-[#fffcf6] dark:[&::-webkit-slider-thumb]:border-[#1d1b17] dark:[&::-webkit-slider-thumb]:bg-[#e7a36f] dark:[&:focus-visible::-webkit-slider-thumb]:ring-[#e7a36f] dark:[&:focus-visible::-webkit-slider-thumb]:ring-offset-[#1d1b17] [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[#efeae0] dark:[&::-moz-range-track]:bg-[#2a2723] [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-[#fffcf6] [&::-moz-range-thumb]:bg-[#b5522a] [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-110 [&::-moz-range-thumb]:active:scale-95 [&:focus-visible::-moz-range-thumb]:ring-2 [&:focus-visible::-moz-range-thumb]:ring-[#b5522a] [&:focus-visible::-moz-range-thumb]:ring-offset-2 [&:focus-visible::-moz-range-thumb]:ring-offset-[#fffcf6] dark:[&::-moz-range-thumb]:border-[#1d1b17] dark:[&::-moz-range-thumb]:bg-[#e7a36f] dark:[&:focus-visible::-moz-range-thumb]:ring-[#e7a36f] dark:[&:focus-visible::-moz-range-thumb]:ring-offset-[#1d1b17]";

type SliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
};

function LabeledRange({ id, label, value, min, max, unit, onChange }: SliderProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <span className="font-serif text-lg tabular-nums">
          {value}
          <span className={`ml-1 font-sans text-xs ${quiet}`}>{unit}</span>
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={rangeClass}
      />
    </div>
  );
}

export type FieldSlidersProps = {
  brightness?: number;
  grain?: number;
};

/** Two labeled ranges with live values. */
export function FieldSliders({ brightness = 62, grain = 18 }: FieldSlidersProps) {
  const base = useId();
  const [light, setLight] = useState(brightness);
  const [texture, setTexture] = useState(grain);

  return (
    <section className={`${shell} space-y-4`} aria-label="Field sliders">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/field-sliders.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Field sliders</h3>
      </div>
      <LabeledRange id={`${base}-light`} label="Brightness" value={light} min={0} max={100} unit="%" onChange={setLight} />
      <LabeledRange id={`${base}-grain`} label="Grain" value={texture} min={0} max={40} unit="px" onChange={setTexture} />
    </section>
  );
}
