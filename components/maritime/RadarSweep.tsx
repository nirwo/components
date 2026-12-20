"use client";

import Image from "next/image";
import { useState } from "react";

type Contact = {
  id: string;
  callsign: string;
  type: "Merchant" | "Escort" | "Unknown";
  bearing: number;
  nm: number;
  x: number;
  y: number;
};

const CONTACTS: Contact[] = [
  { id: "c1", callsign: "MER-408", type: "Merchant", bearing: 52, nm: 8.4, x: 136, y: 66 },
  { id: "c2", callsign: "ESC-12", type: "Escort", bearing: 312, nm: 6.1, x: 68, y: 68 },
  { id: "c3", callsign: "UNK-03", type: "Unknown", bearing: 144, nm: 11.2, x: 132, y: 138 },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

/** Maritime sector radar scope with selectable contacts and range ring scaling. */
export function RadarSweep() {
  const [rangeNm, setRangeNm] = useState<12 | 24 | 48>(24);
  const [selectedId, setSelectedId] = useState<string>("c3");
  const selected = CONTACTS.find((c) => c.id === selectedId) ?? CONTACTS[0];

  return (
    <section className={shell} aria-label="Radar sweep">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/radar-sweep.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <div>
            <h3 className="text-sm font-medium tracking-tight">Radar sweep</h3>
            <p className={`text-xs ${quiet}`}>{CONTACTS.length} surface echoes</p>
          </div>
        </div>
        <div className="flex gap-1 rounded-full bg-[#f2ece2] p-0.5 dark:bg-[#282520]" role="group" aria-label="Radar range">
          {([12, 24, 48] as const).map((nm) => (
            <button
              key={nm}
              type="button"
              aria-pressed={rangeNm === nm}
              onClick={() => setRangeNm(nm)}
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors ${
                rangeNm === nm
                  ? "bg-[#1d1a16] text-[#fffcf6] dark:bg-[#f4efe6] dark:text-[#1d1a16]"
                  : "text-[#4f4940] dark:text-[#c4baad]"
              }`}
            >
              {nm}nm
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <svg viewBox="0 0 200 200" className="h-36 w-36 shrink-0" role="img" aria-label={`Radar scope at ${rangeNm} nautical miles`}>
          <circle cx="100" cy="100" r="84" className="fill-[#f4eee4] stroke-[#d6cbb9] dark:fill-[#151310] dark:stroke-[#3b352d]" />
          <circle cx="100" cy="100" r="56" fill="none" className="stroke-[#dcd2c2] dark:stroke-[#2f2a24]" strokeDasharray="3 3" />
          <circle cx="100" cy="100" r="28" fill="none" className="stroke-[#dcd2c2] dark:stroke-[#2f2a24]" strokeDasharray="3 3" />
          <line x1="16" y1="100" x2="184" y2="100" className="stroke-[#e2d8c9] dark:stroke-[#292520]" />
          <line x1="100" y1="16" x2="100" y2="184" className="stroke-[#e2d8c9] dark:stroke-[#292520]" />
          <path d="M 100 100 L 100 16 A 84 84 0 0 1 164 46 Z" className="fill-[#b5522a]/18 dark:fill-[#e7a36f]/18" />
          <line x1="100" y1="100" x2="164" y2="46" strokeWidth="1.5" className="stroke-[#b5522a] dark:stroke-[#e7a36f]" />
          {CONTACTS.map((c) => {
            const isSel = c.id === selected.id;
            const fill =
              c.type === "Unknown"
                ? "fill-[#9d2c2c] dark:fill-[#f0b0aa]"
                : c.type === "Escort"
                  ? "fill-[#1f6a4e] dark:fill-[#8fd0b4]"
                  : "fill-[#b5522a] dark:fill-[#e7a36f]";
            return (
              <g key={c.id} onClick={() => setSelectedId(c.id)} className="cursor-pointer">
                {isSel ? (
                  <circle cx={c.x} cy={c.y} r="10" fill="none" strokeWidth="1.5" className="stroke-[#b5522a] dark:stroke-[#e7a36f]" />
                ) : null}
                <circle cx={c.x} cy={c.y} r="4.5" className={fill} />
              </g>
            );
          })}
          <circle cx="100" cy="100" r="3" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
        </svg>

        <div className="min-w-0 flex-1 space-y-2 text-xs">
          <div className="rounded-xl bg-[#f4eee4] p-2.5 dark:bg-[#26231e]">
            <p className="font-mono text-[11px] font-semibold">{selected.callsign}</p>
            <p className={`mt-0.5 text-[11px] ${quiet}`}>{selected.type} contact</p>
            <dl className="mt-2 grid grid-cols-2 gap-1 text-[11px] tabular-nums">
              <div>
                <dt className={quiet}>BRG</dt>
                <dd className="font-serif text-sm">{String(selected.bearing).padStart(3, "0")}°</dd>
              </div>
              <div>
                <dt className={quiet}>RNG</dt>
                <dd className="font-serif text-sm">{((selected.nm * rangeNm) / 24).toFixed(1)} nm</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-wrap gap-1">
            {CONTACTS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === selected.id}
                onClick={() => setSelectedId(c.id)}
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] transition-colors ${
                  c.id === selected.id
                    ? "bg-[#b5522a] text-[#fffcf6] dark:bg-[#e7a36f] dark:text-[#1d1a16]"
                    : "bg-[#f2ece2] text-[#4f4940] dark:bg-[#282520] dark:text-[#c4baad]"
                }`}
              >
                {c.callsign}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
