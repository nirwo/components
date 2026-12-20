import Image from "next/image";

const petals = [
  { name: "Search", value: 82 },
  { name: "Docs", value: 64 },
  { name: "Billing", value: 48 },
  { name: "Mail", value: 36 },
  { name: "Status", value: 58 },
  { name: "Hooks", value: 44 },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type PetalChartProps = {
  items?: Array<{ name: string; value: number }>;
};

/** Six shares arranged as a bloom, with a legend. */
export function PetalChart({ items = petals }: PetalChartProps) {
  const slice = items.slice(0, 6);
  const step = 360 / Math.max(slice.length, 1);

  return (
    <section className={shell} aria-label="Petal chart">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/petal-chart.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Petal chart</h3>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <svg
          viewBox="0 0 200 200"
          className="h-36 w-36 shrink-0"
          role="img"
          aria-label={`Petal comparison: ${slice.map((petal) => `${petal.name} ${petal.value}`).join(", ")}`}
        >
          {slice.map((petal, index) => {
            const ry = 18 + petal.value * 0.42;
            const copper = index % 2 === 0;
            return (
              <ellipse
                key={petal.name}
                cx="100"
                cy={100 - ry}
                rx="13"
                ry={ry}
                transform={`rotate(${(index * step).toFixed(1)} 100 100)`}
                opacity={0.55 + (index % 3) * 0.12}
                className={copper ? "fill-[#b5522a] dark:fill-[#e7a36f]" : "fill-[#1f6a4e] dark:fill-[#8fd0b4]"}
              />
            );
          })}
          <circle cx="100" cy="100" r="18" className="fill-[#fffcf6] dark:fill-[#1d1b17]" />
          <text
            x="100"
            y="104"
            textAnchor="middle"
            fontSize="11"
            className="fill-[#1d1a16] dark:fill-[#f4efe6]"
            style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
          >
            Mix
          </text>
        </svg>
        <ul className="min-w-0 flex-1 space-y-1 text-sm">
          {slice.map((petal, index) => (
            <li key={petal.name} className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${index % 2 === 0 ? "bg-[#b5522a] dark:bg-[#e7a36f]" : "bg-[#1f6a4e] dark:bg-[#8fd0b4]"}`}
                  aria-hidden="true"
                />
                <span className="truncate">{petal.name}</span>
              </span>
              <span className={`font-serif tabular-nums ${quiet}`}>{petal.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
