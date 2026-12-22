"use client";

import Image from "next/image";
import { useState } from "react";

type ThreatTier = {
  level: number;
  label: string;
  advisory: string;
  color: string;
  darkColor: string;
  badge: string;
};

const TIERS: ThreatTier[] = [
  {
    level: 1,
    label: "Guarded",
    advisory: "Normal shipping cadence; passive watch active.",
    color: "#1f6a4e",
    darkColor: "#8fd0b4",
    badge: "bg-[#1f6a4e]/12 text-[#1f6a4e] dark:bg-[#8fd0b4]/15 dark:text-[#8fd0b4]",
  },
  {
    level: 2,
    label: "Low",
    advisory: "Minor AIS drift noted near outer anchorage.",
    color: "#557a46",
    darkColor: "#a8cf91",
    badge: "bg-[#557a46]/12 text-[#476a39] dark:bg-[#a8cf91]/15 dark:text-[#a8cf91]",
  },
  {
    level: 3,
    label: "Elevated",
    advisory: "Intermittent GNSS interference; verify radar fixes.",
    color: "#b87a2e",
    darkColor: "#e5b870",
    badge: "bg-[#b87a2e]/15 text-[#85541a] dark:bg-[#e5b870]/15 dark:text-[#e5b870]",
  },
  {
    level: 4,
    label: "High",
    advisory: "Active spoofing corridor; escort routing recommended.",
    color: "#b5522a",
    darkColor: "#e7a36f",
    badge: "bg-[#b5522a]/15 text-[#99421f] dark:bg-[#e7a36f]/15 dark:text-[#e7a36f]",
  },
  {
    level: 5,
    label: "Critical",
    advisory: "Immediate diversion advised; dual-nav fallback active.",
    color: "#9d2c2c",
    darkColor: "#f0b0aa",
    badge: "bg-[#9d2c2c]/15 text-[#9d2c2c] dark:bg-[#f0b0aa]/15 dark:text-[#f0b0aa]",
  },
];

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

/** Five-tier segmented threat meter with interactive posture selector and live needle. */
export function ThreatMeter() {
  const [index, setIndex] = useState(2);
  const current = TIERS[index];
  const needleDeg = 198 + index * 36;
  const [nx, ny] = polar(100, 96, 54, needleDeg);

  return (
    <section className={shell} aria-label="Threat meter">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/threat-meter.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <div>
            <h3 className="text-sm font-medium tracking-tight">Threat meter</h3>
            <p className={`text-xs ${quiet}`}>Tier {current.level} of 5</p>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${current.badge}`}>
          {current.label}
        </span>
      </div>

      <svg viewBox="0 0 200 112" className="mt-1 h-28 w-full" role="img" aria-label={`Threat level ${current.label}`}>
        {TIERS.map((tier, idx) => {
          const start = 182 + idx * 36;
          const end = start + 31;
          const isLit = idx <= index;
          return (
            <path
              key={tier.label}
              d={arcPath(100, 96, 70, start, end)}
              fill="none"
              stroke={tier.color}
              strokeWidth={idx === index ? 13 : 10}
              strokeLinecap="round"
              opacity={isLit ? 1 : 0.22}
              className="transition-all duration-300"
            />
          );
        })}
        <line
          x1="100"
          y1="96"
          x2={nx.toFixed(1)}
          y2={ny.toFixed(1)}
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-[#1d1a16] transition-all duration-300 dark:stroke-[#f4efe6]"
        />
        <circle cx="100" cy="96" r="5.5" className="fill-[#b5522a] dark:fill-[#e7a36f]" />
      </svg>

      <div className="mt-1 grid grid-cols-5 gap-1" role="group" aria-label="Select threat level">
        {TIERS.map((tier, idx) => {
          const active = idx === index;
          return (
            <button
              key={tier.label}
              type="button"
              aria-pressed={active}
              onClick={() => setIndex(idx)}
              className={`rounded-lg py-1 text-[11px] font-medium transition-colors ${
                active
                  ? "bg-[#1d1a16] text-[#fffcf6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "bg-[#f2ece2] text-[#4f4940] hover:bg-[#e8dfd1] dark:bg-[#282520] dark:text-[#c4baad] dark:hover:bg-[#322e28]"
              }`}
            >
              L{tier.level}
            </button>
          );
        })}
      </div>

      <p className={`mt-2.5 text-xs leading-relaxed ${quiet}`}>{current.advisory}</p>
    </section>
  );
}
