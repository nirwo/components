"use client";

import Image from "next/image";
import { useState } from "react";

type VesselKind = "cargo" | "tanker" | "patrol";
type AisState = "transmitting" | "spoofed" | "dark";

type Vessel = {
  id: string;
  name: string;
  mmsi: string;
  kind: VesselKind;
  knots: number;
  heading: number;
  ais: AisState;
  sector: string;
};

const FLEET: Vessel[] = [
  { id: "v1", name: "MV Cedar Meridian", mmsi: "248910412", kind: "cargo", knots: 14.2, heading: 284, ais: "transmitting", sector: "32.8°N 34.4°E" },
  { id: "v2", name: "MT Amber Horizon", mmsi: "538007291", kind: "tanker", knots: 11.6, heading: 118, ais: "spoofed", sector: "31.9°N 33.7°E" },
  { id: "v3", name: "PV Kestrel Four", mmsi: "428000184", kind: "patrol", knots: 22.8, heading: 42, ais: "transmitting", sector: "32.5°N 34.9°E" },
  { id: "v4", name: "MV Solis Trader", mmsi: "352004819", kind: "cargo", knots: 0.4, heading: 196, ais: "dark", sector: "33.1°N 34.1°E" },
];

function VesselIcon({ kind }: { kind: VesselKind }) {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0 rounded-lg border border-[#e4dcd0] bg-[#efebe4] dark:border-[#3c3730] dark:bg-[#26231e]" aria-hidden="true">
      <defs>
        <linearGradient id={`copper-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e29c6b" />
          <stop offset="100%" stopColor="#a85328" />
        </linearGradient>
      </defs>
      {kind === "cargo" ? (
        <g>
          <ellipse cx="20" cy="30" rx="13" ry="2.2" fill="#1d1a16" opacity="0.14" />
          <path d="M7 24h26l-3 5H10l-3-5Z" fill="#2c2926" />
          <rect x="11" y="18" width="6.5" height="5.5" rx="0.8" fill={`url(#copper-${kind})`} />
          <rect x="18.5" y="18" width="6.5" height="5.5" rx="0.8" fill="#dfd6c8" stroke="#c5baa8" strokeWidth="0.6" />
          <rect x="14.5" y="13" width="6.5" height="4.8" rx="0.8" fill={`url(#copper-${kind})`} />
          <rect x="26" y="15" width="4" height="8.5" rx="0.8" fill="#46413b" />
          <rect x="27" y="16.5" width="2" height="1.5" rx="0.3" fill="#f4efe6" />
        </g>
      ) : kind === "tanker" ? (
        <g>
          <ellipse cx="20" cy="30" rx="13.5" ry="2.2" fill="#1d1a16" opacity="0.14" />
          <path d="M6.5 24.5h27l-2.8 4.8H9.3l-2.8-4.8Z" fill="#2c2926" />
          <circle cx="13" cy="21" r="3.4" fill={`url(#copper-${kind})`} />
          <circle cx="19.5" cy="21" r="3.4" fill={`url(#copper-${kind})`} />
          <circle cx="26" cy="21" r="3.4" fill={`url(#copper-${kind})`} />
          <path d="M29.5 16.5h3v7.5h-3z" fill="#dfd6c8" stroke="#c5baa8" strokeWidth="0.6" />
          <rect x="30.2" y="14" width="1.6" height="2.5" rx="0.4" fill="#2c2926" />
        </g>
      ) : (
        <g>
          <ellipse cx="20" cy="30" rx="13" ry="2.2" fill="#1d1a16" opacity="0.14" />
          <path d="M6 25l3.5-2.5h21.5l3 2.5-3.2 4H9.2L6 25Z" fill="#2c2926" />
          <path d="M13 22.5l3.5-5.5h8.5l2.5 5.5H13Z" fill="#dfd6c8" stroke="#c5baa8" strokeWidth="0.6" />
          <line x1="20.5" y1="17" x2="20.5" y2="11" stroke="#2c2926" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="20.5" cy="10.5" r="2.3" fill={`url(#copper-${kind})`} />
        </g>
      )}
    </svg>
  );
}

const AIS_TONE: Record<AisState, { label: string; dot: string; text: string }> = {
  transmitting: { label: "AIS lock", dot: "bg-[#1f6a4e] dark:bg-[#8fd0b4]", text: "text-[#1f6a4e] dark:text-[#8fd0b4]" },
  spoofed: { label: "Spoofed", dot: "bg-[#b5522a] dark:bg-[#e7a36f]", text: "text-[#b5522a] dark:text-[#e7a36f]" },
  dark: { label: "AIS dark", dot: "bg-[#9d2c2c] dark:bg-[#f0b0aa]", text: "text-[#9d2c2c] dark:text-[#f0b0aa]" },
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type VesselWatchProps = {
  vessels?: Vessel[];
};

/** Live AIS fleet roster with sculpted vessel class icons and heading/speed telemetry. */
export function VesselWatch({ vessels = FLEET }: VesselWatchProps) {
  const [filter, setFilter] = useState<VesselKind | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(vessels[0]?.id ?? "v1");

  const visible = filter === "all" ? vessels : vessels.filter((v) => v.kind === filter);
  const active = visible.find((v) => v.id === selectedId) ?? visible[0];

  return (
    <section className={shell} aria-label="Vessel watch">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/vessel-watch.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <div>
            <h3 className="text-sm font-medium tracking-tight">Vessel watch</h3>
            <p className={`text-xs ${quiet}`}>{visible.length} tracked contacts</p>
          </div>
        </div>
        <div className="flex gap-1 rounded-full bg-[#f2ece2] p-0.5 dark:bg-[#282520]" role="group" aria-label="Vessel class">
          {(["all", "cargo", "tanker", "patrol"] as const).map((kind) => {
            const pressed = filter === kind;
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={pressed}
                onClick={() => setFilter(kind)}
                className={`rounded-full px-2 py-1 text-[11px] font-medium capitalize transition-colors ${
                  pressed
                    ? "bg-[#1d1a16] text-[#fffcf6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                    : "text-[#4f4940] hover:text-[#1d1a16] dark:text-[#c4baad] dark:hover:text-[#f4efe6]"
                }`}
              >
                {kind}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        {visible.map((vessel) => {
          const tone = AIS_TONE[vessel.ais];
          const isSelected = active?.id === vessel.id;
          return (
            <li key={vessel.id}>
              <button
                type="button"
                onClick={() => setSelectedId(vessel.id)}
                aria-pressed={isSelected}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                  isSelected
                    ? "border-[#b5522a]/50 bg-[#f8f2e8] dark:border-[#e7a36f]/45 dark:bg-[#26221c]"
                    : "border-transparent hover:bg-[#f6f0e6] dark:hover:bg-[#24211c]"
                }`}
              >
                <VesselIcon kind={vessel.kind} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{vessel.name}</span>
                    <span className="font-serif text-xs tabular-nums">{vessel.knots.toFixed(1)} kn</span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2 text-[11px]">
                    <span className={`truncate tabular-nums ${quiet}`}>
                      HDG {String(vessel.heading).padStart(3, "0")}° · {vessel.sector}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-medium ${tone.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} aria-hidden="true" />
                      {tone.label}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {active ? (
        <div className="mt-2.5 flex items-center justify-between rounded-xl bg-[#f4eee4] px-3 py-1.5 text-[11px] dark:bg-[#26231e]">
          <span className={`tabular-nums ${quiet}`}>MMSI {active.mmsi}</span>
          <span className="font-medium capitalize">Class: {active.kind}</span>
        </div>
      ) : null}
    </section>
  );
}
