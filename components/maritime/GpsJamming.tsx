"use client";

import Image from "next/image";
import { useState } from "react";

type SectorKey = "east-med" | "baltic" | "red-sea";

type JammingSector = {
  label: string;
  severity: "Clear" | "Elevated" | "Severe";
  driftMeters: number;
  bands: { name: string; snr: number; jammed: boolean }[];
  grid: number[];
};

const SECTORS: Record<SectorKey, JammingSector> = {
  "east-med": {
    label: "East Med",
    severity: "Severe",
    driftMeters: 420,
    bands: [
      { name: "L1 C/A", snr: 18, jammed: true },
      { name: "L2C", snr: 26, jammed: true },
      { name: "L5", snr: 41, jammed: false },
    ],
    grid: [0.2, 0.35, 0.65, 0.9, 0.95, 0.7, 0.3, 0.5, 0.85, 1, 0.9, 0.45, 0.15, 0.4, 0.75, 0.6, 0.35, 0.2],
  },
  baltic: {
    label: "Baltic",
    severity: "Elevated",
    driftMeters: 115,
    bands: [
      { name: "L1 C/A", snr: 29, jammed: true },
      { name: "L2C", snr: 38, jammed: false },
      { name: "L5", snr: 44, jammed: false },
    ],
    grid: [0.1, 0.2, 0.55, 0.7, 0.45, 0.2, 0.15, 0.45, 0.65, 0.5, 0.3, 0.15, 0.1, 0.2, 0.3, 0.25, 0.15, 0.1],
  },
  "red-sea": {
    label: "Red Sea",
    severity: "Clear",
    driftMeters: 4,
    bands: [
      { name: "L1 C/A", snr: 45, jammed: false },
      { name: "L2C", snr: 46, jammed: false },
      { name: "L5", snr: 48, jammed: false },
    ],
    grid: [0.08, 0.1, 0.12, 0.15, 0.1, 0.08, 0.1, 0.14, 0.18, 0.12, 0.1, 0.08, 0.06, 0.1, 0.12, 0.1, 0.08, 0.06],
  },
};

const SEV_STYLE: Record<JammingSector["severity"], string> = {
  Clear: "bg-[#1f6a4e]/12 text-[#1f6a4e] dark:bg-[#8fd0b4]/15 dark:text-[#8fd0b4]",
  Elevated: "bg-[#8a6a3b]/15 text-[#735628] dark:bg-[#e0c48a]/15 dark:text-[#e0c48a]",
  Severe: "bg-[#9d2c2c]/15 text-[#9d2c2c] dark:bg-[#f0b0aa]/15 dark:text-[#f0b0aa]",
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

/** GNSS interference, L1/L2/L5 carrier-to-noise bars, and spoofing drift monitor. */
export function GpsJamming() {
  const [sectorKey, setSectorKey] = useState<SectorKey>("east-med");
  const sector = SECTORS[sectorKey];

  return (
    <section className={shell} aria-label="GPS jamming monitor">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/gps-jamming.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <div>
            <h3 className="text-sm font-medium tracking-tight">GPS jamming</h3>
            <p className={`text-xs tabular-nums ${quiet}`}>Spoof drift ±{sector.driftMeters} m</p>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${SEV_STYLE[sector.severity]}`}>
          {sector.severity}
        </span>
      </div>

      <div className="mt-3 flex gap-1 rounded-full bg-[#f2ece2] p-0.5 dark:bg-[#282520]" role="group" aria-label="Monitoring sector">
        {(Object.keys(SECTORS) as SectorKey[]).map((key) => {
          const pressed = sectorKey === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={pressed}
              onClick={() => setSectorKey(key)}
              className={`flex-1 rounded-full py-1 text-[11px] font-medium transition-colors ${
                pressed
                  ? "bg-[#1d1a16] text-[#fffcf6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "text-[#4f4940] hover:text-[#1d1a16] dark:text-[#c4baad] dark:hover:text-[#f4efe6]"
              }`}
            >
              {SECTORS[key].label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-6 gap-1" role="img" aria-label={`${sector.label} interference intensity map`}>
        {sector.grid.map((cell, idx) => {
          const tone =
            cell > 0.75
              ? "bg-[#9d2c2c] dark:bg-[#e57c73]"
              : cell > 0.4
                ? "bg-[#b5522a] dark:bg-[#e7a36f]"
                : "bg-[#1f6a4e] dark:bg-[#8fd0b4]";
          return (
            <span
              key={idx}
              className={`h-4 rounded-[4px] transition-opacity duration-300 ${tone}`}
              style={{ opacity: 0.2 + cell * 0.8 }}
            />
          );
        })}
      </div>

      <ul className="mt-3 space-y-1.5">
        {sector.bands.map((band) => (
          <li key={band.name} className="flex items-center gap-2 text-xs">
            <span className={`w-12 shrink-0 font-mono text-[11px] ${quiet}`}>{band.name}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#ebe4d8] dark:bg-[#2b2722]">
              <span
                className={`block h-full rounded-full transition-all duration-300 ${
                  band.jammed ? "bg-[#b5522a] dark:bg-[#e7a36f]" : "bg-[#1f6a4e] dark:bg-[#8fd0b4]"
                }`}
                style={{ width: `${Math.min(100, (band.snr / 50) * 100)}%` }}
              />
            </span>
            <span className="w-14 shrink-0 text-right font-serif text-xs tabular-nums">{band.snr} dB-Hz</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
