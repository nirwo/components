"use client";

import Image from "next/image";
import { useState } from "react";

type Band = {
  id: string;
  label: string;
  freq: string;
  floorDbm: number;
  status: "Clean" | "Noisy" | "Degraded";
  bars: number[];
};

const BANDS: Band[] = [
  { id: "ais", label: "AIS-A", freq: "161.975 MHz", floorDbm: -104, status: "Clean", bars: [24, 30, 28, 62, 74, 34, 26, 22, 48, 30, 24, 28] },
  { id: "vhf", label: "VHF-16", freq: "156.800 MHz", floorDbm: -96, status: "Noisy", bars: [42, 54, 48, 70, 62, 58, 84, 66, 52, 48, 60, 44] },
  { id: "gnss", label: "GNSS-L1", freq: "1575.42 MHz", floorDbm: -78, status: "Degraded", bars: [68, 78, 92, 96, 88, 94, 86, 79, 91, 95, 84, 76] },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

/** RF and maritime channel spectrum analyzer with noise floor readout. */
export function SignalSpectrum() {
  const [activeId, setActiveId] = useState("gnss");
  const band = BANDS.find((b) => b.id === activeId) ?? BANDS[0];

  return (
    <section className={shell} aria-label="Signal spectrum">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/signal-spectrum.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <div>
            <h3 className="text-sm font-medium tracking-tight">Signal spectrum</h3>
            <p className={`font-mono text-[11px] ${quiet}`}>{band.freq}</p>
          </div>
        </div>
        <p className="font-serif text-xl tabular-nums leading-none">
          {band.floorDbm} <span className={`font-sans text-[11px] ${quiet}`}>dBm</span>
        </p>
      </div>

      <div className="mt-3 flex h-24 items-end gap-1 rounded-xl bg-[#f4eee4] p-2.5 dark:bg-[#151310]" role="img" aria-label={`${band.label} spectrum`}>
        {band.bars.map((height, idx) => {
          const hot = height > 80;
          return (
            <span
              key={idx}
              className={`w-full rounded-t-[3px] transition-all duration-300 ${
                hot ? "bg-[#9d2c2c] dark:bg-[#f0b0aa]" : "bg-[#b5522a] dark:bg-[#e7a36f]"
              }`}
              style={{ height: `${height}%`, opacity: 0.45 + (height / 100) * 0.55 }}
            />
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex gap-1" role="group" aria-label="Frequency band">
          {BANDS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === band.id}
              onClick={() => setActiveId(item.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                item.id === band.id
                  ? "bg-[#1d1a16] text-[#fffcf6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "bg-[#f2ece2] text-[#4f4940] dark:bg-[#282520] dark:text-[#c4baad]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className={`text-xs font-medium ${band.status === "Degraded" ? "text-[#9d2c2c] dark:text-[#f0b0aa]" : quiet}`}>
          {band.status}
        </span>
      </div>
    </section>
  );
}
