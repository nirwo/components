import Image from "next/image";
import { useId } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type LiquidGaugeProps = {
  value?: number;
  label?: string;
};

/** A filling well for a single percentage. */
export function LiquidGauge({ value = 64, label = "Storage pool" }: LiquidGaugeProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `well-${uid}`;
  const clamped = Math.max(0, Math.min(100, value));
  const level = 98 - (clamped / 100) * 72;

  return (
    <section className={shell} aria-label="Liquid gauge">
      <style>{`
        @keyframes cairn-well-${uid} { from { transform: translateX(0); } to { transform: translateX(-40px); } }
        .cairn-well-${uid} { animation: cairn-well-${uid} 2.8s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .cairn-well-${uid} { animation: none; } }
      `}</style>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0" role="img" aria-label={`${label} is ${clamped} percent full`}>
          <defs>
            <clipPath id={clipId}>
              <circle cx="60" cy="60" r="46" />
            </clipPath>
          </defs>
          <circle cx="60" cy="60" r="46" className="fill-[#efeae0] dark:fill-[#2a2723]" />
          <g clipPath={`url(#${clipId})`}>
            <g className={`cairn-well-${uid}`}>
              <path
                className="fill-[#1f6a4e] dark:fill-[#1d6b52]"
                d={`M -40 ${level.toFixed(1)} Q -20 ${(level - 6).toFixed(1)} 0 ${level.toFixed(1)} T 40 ${level.toFixed(1)} T 80 ${level.toFixed(1)} T 120 ${level.toFixed(1)} T 160 ${level.toFixed(1)} V 140 H -40 Z`}
              />
              <path
                className="fill-[#8fd0b4]/70"
                d={`M -40 ${(level + 4).toFixed(1)} Q -20 ${(level - 2).toFixed(1)} 0 ${(level + 4).toFixed(1)} T 40 ${(level + 4).toFixed(1)} T 80 ${(level + 4).toFixed(1)} T 120 ${(level + 4).toFixed(1)} T 160 ${(level + 4).toFixed(1)} V 140 H -40 Z`}
              />
            </g>
          </g>
          <circle cx="60" cy="60" r="46" fill="none" strokeWidth="2" className="stroke-[#e4dcd0] dark:stroke-[#34302a]" />
        </svg>
        <div>
          <div className="flex items-center gap-2">
            <span className="h-7 w-7 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
              <Image
                src="/icons/liquid-gauge.jpg"
                alt=""
                width={28}
                height={28}
                sizes="28px"
                className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
              />
            </span>
            <h3 className="text-sm font-medium tracking-tight">Liquid gauge</h3>
          </div>
          <p className="mt-1 font-serif text-4xl tabular-nums leading-none">{clamped}%</p>
          <p className={`mt-1 text-xs ${quiet}`}>{label}</p>
        </div>
      </div>
    </section>
  );
}
