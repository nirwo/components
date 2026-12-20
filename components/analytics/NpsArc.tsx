import Image from "next/image";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function point(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
}

function arc(start: number, end: number) {
  const [x1, y1] = point(90, 86, 64, start);
  const [x2, y2] = point(90, 86, 64, end);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A 64 64 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export type NpsArcProps = {
  promoters?: number;
  passives?: number;
  detractors?: number;
};

/** A loyalty score with the mix underneath. */
export function NpsArc({ promoters = 58, passives = 26, detractors = 16 }: NpsArcProps) {
  const score = promoters - detractors;
  const angle = 180 + ((score + 100) / 200) * 180;
  const [nx, ny] = point(90, 86, 64, angle);
  const mix = [
    { name: "Promoters", value: promoters, bar: "bg-[#1f6a4e] dark:bg-[#8fd0b4]" },
    { name: "Passives", value: passives, bar: "bg-[#8a6a3b] dark:bg-[#e0c48a]" },
    { name: "Detractors", value: detractors, bar: "bg-[#9d2c2c] dark:bg-[#f0b0aa]" },
  ];

  return (
    <section className={shell} aria-label="NPS arc">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/nps-arc.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">NPS arc</h3>
        </div>
        <p className={`text-xs ${quiet}`}>n = 480</p>
      </div>
      <div className="relative mx-auto mt-1 h-28 w-full max-w-xs">
        <svg viewBox="0 0 180 100" className="h-full w-full" role="img" aria-label={`Net promoter score ${score}`}>
          <path d={arc(180, 240)} fill="none" strokeWidth="12" strokeLinecap="butt" className="stroke-[#9d2c2c] dark:stroke-[#f0b0aa]" />
          <path d={arc(240, 300)} fill="none" strokeWidth="12" className="stroke-[#8a6a3b] dark:stroke-[#e0c48a]" />
          <path d={arc(300, 360)} fill="none" strokeWidth="12" strokeLinecap="butt" className="stroke-[#1f6a4e] dark:stroke-[#8fd0b4]" />
          <circle cx={nx} cy={ny} r="6" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
        </svg>
        <p className="absolute inset-x-0 bottom-0 text-center font-serif text-3xl tabular-nums leading-none">{score}</p>
      </div>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full" aria-hidden="true">
        {mix.map((item) => (
          <div key={item.name} className={item.bar} style={{ width: `${item.value}%` }} />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-3 gap-2 text-xs">
        {mix.map((item) => (
          <li key={item.name}>
            <span className={`block ${quiet}`}>{item.name}</span>
            <span className="font-serif text-base tabular-nums">{item.value}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
