"use client";

import Image from "next/image";
import { useState } from "react";

type Corridor = {
  id: string;
  name: string;
  transits: number;
  delayHrs: number;
  seaState: string;
  posture: "Open" | "Caution" | "Escort";
};

const CORRIDORS: Corridor[] = [
  { id: "suez", name: "Suez Approach", transits: 48, delayHrs: 3.5, seaState: "Calm · 0.6m", posture: "Caution" },
  { id: "hormuz", name: "Strait of Hormuz", transits: 64, delayHrs: 6.2, seaState: "Moderate · 1.4m", posture: "Escort" },
  { id: "gibraltar", name: "Gibraltar Lane", transits: 92, delayHrs: 0.4, seaState: "Slight · 0.9m", posture: "Open" },
];

const POSTURE_TONE: Record<Corridor["posture"], string> = {
  Open: "bg-[#1f6a4e]/12 text-[#1f6a4e] dark:bg-[#8fd0b4]/15 dark:text-[#8fd0b4]",
  Caution: "bg-[#8a6a3b]/15 text-[#8a6a3b] dark:bg-[#e0c48a]/15 dark:text-[#e0c48a]",
  Escort: "bg-[#b5522a]/15 text-[#b5522a] dark:bg-[#e7a36f]/15 dark:text-[#e7a36f]",
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

/** Maritime chokepoint queue, delay index, and escort posture panel. */
export function CorridorStatus() {
  const [selectedId, setSelectedId] = useState("hormuz");
  const active = CORRIDORS.find((c) => c.id === selectedId) ?? CORRIDORS[0];

  return (
    <section className={shell} aria-label="Corridor status">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/corridor-status.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Corridor status</h3>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${POSTURE_TONE[active.posture]}`}>
          {active.posture}
        </span>
      </div>

      <div className="mt-3 space-y-1.5" role="group" aria-label="Shipping corridors">
        {CORRIDORS.map((c) => {
          const isSel = c.id === active.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={isSel}
              onClick={() => setSelectedId(c.id)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                isSel
                  ? "border-[#b5522a]/50 bg-[#f8f2e8] dark:border-[#e7a36f]/45 dark:bg-[#26221c]"
                  : "border-transparent hover:bg-[#f6f0e6] dark:hover:bg-[#24211c]"
              }`}
            >
              <span className="font-medium">{c.name}</span>
              <span className={`tabular-nums ${quiet}`}>+{c.delayHrs.toFixed(1)}h</span>
            </button>
          );
        })}
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#f4eee4] p-2.5 text-center dark:bg-[#26231e]">
        <div>
          <dt className={`text-[10px] uppercase tracking-wider ${quiet}`}>24h Transits</dt>
          <dd className="mt-0.5 font-serif text-base tabular-nums">{active.transits}</dd>
        </div>
        <div>
          <dt className={`text-[10px] uppercase tracking-wider ${quiet}`}>Avg Delay</dt>
          <dd className="mt-0.5 font-serif text-base tabular-nums">{active.delayHrs}h</dd>
        </div>
        <div>
          <dt className={`text-[10px] uppercase tracking-wider ${quiet}`}>Sea State</dt>
          <dd className="mt-0.5 text-[11px] font-medium leading-tight">{active.seaState}</dd>
        </div>
      </dl>
    </section>
  );
}
