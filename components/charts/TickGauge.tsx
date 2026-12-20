import Image from "next/image";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function point(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
}

export type TickGaugeProps = {
  value?: number;
  label?: string;
};

/** A needle on a ticked semicircle. */
export function TickGauge({ value = 68, label = "Lane load" }: TickGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const angle = 180 + (clamped / 100) * 180;
  const ticks = Array.from({ length: 21 }, (_, index) => {
    const deg = 180 + (index / 20) * 180;
    const outer = point(100, 96, 72, deg);
    const inner = point(100, 96, index % 5 === 0 ? 60 : 66, deg);
    return { outer, inner, major: index % 5 === 0 };
  });
  const [nx, ny] = point(100, 96, 52, angle);

  return (
    <section className={shell} aria-label="Tick gauge">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/tick-gauge.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Tick gauge</h3>
        </div>
        <p className="font-serif text-3xl tabular-nums leading-none">{clamped}</p>
      </div>
      <svg viewBox="0 0 200 120" className="mt-1 h-32 w-full" role="img" aria-label={`${label} ${clamped} out of 100`}>
        {ticks.map((tick, index) => (
          <line
            key={index}
            x1={tick.inner[0].toFixed(1)}
            y1={tick.inner[1].toFixed(1)}
            x2={tick.outer[0].toFixed(1)}
            y2={tick.outer[1].toFixed(1)}
            strokeWidth={tick.major ? 2 : 1}
            className="stroke-[#cfc6b8] dark:stroke-[#4a453d]"
          />
        ))}
        <line
          x1="100"
          y1="96"
          x2={nx.toFixed(1)}
          y2={ny.toFixed(1)}
          strokeWidth="3"
          strokeLinecap="round"
          className="stroke-[#b5522a] dark:stroke-[#e7a36f]"
        />
        <circle cx="100" cy="96" r="5" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
        <text x="22" y="112" fontSize="11" className="fill-[#4f4940] dark:fill-[#c4baad]">
          0
        </text>
        <text x="178" y="112" fontSize="11" textAnchor="end" className="fill-[#4f4940] dark:fill-[#c4baad]">
          100
        </text>
      </svg>
      <p className={`text-xs ${quiet}`}>{label}</p>
    </section>
  );
}
