import Image from "next/image";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const weeks = [18, 22, 19, 26, 24, 30, 28, 36, 33, 42, 40, 48];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function sparkPath(values: number[], width: number, height: number) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const line = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - ((value - min) / span) * (height - 8) - 4;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return { line, area: `${line} L ${width.toFixed(1)} ${height} L 0 ${height} Z` };
}

export type RevenueSparkProps = {
  amount?: number;
  delta?: number;
  series?: number[];
  caption?: string;
};

/** A headline total, a delta, and twelve weeks in one stroke. */
export function RevenueSpark({
  amount = 48290,
  delta = 6.4,
  series = weeks,
  caption = "Last 12 weeks",
}: RevenueSparkProps) {
  const { line, area } = sparkPath(series, 280, 72);
  const up = delta >= 0;

  return (
    <section className={shell} aria-label="Revenue spark">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
              <Image
                src="/icons/revenue-spark.jpg"
                alt=""
                width={36}
                height={36}
                sizes="36px"
                className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
              />
            </span>
            <h3 className="text-sm font-medium tracking-tight">Revenue spark</h3>
          </div>
          <p className="mt-2 font-serif text-3xl tabular-nums leading-none">{money.format(amount)}</p>
        </div>
        <p
          className={`rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ${
            up
              ? "bg-[#e5f2eb] text-[#1f6a4e] dark:bg-[#1a2e26] dark:text-[#8fd0b4]"
              : "bg-[#fdeceb] text-[#9d2c2c] dark:bg-[#3a1d1c] dark:text-[#f0b0aa]"
          }`}
        >
          {up ? "+" : ""}
          {delta.toFixed(1)}%
        </p>
      </div>
      <svg
        viewBox="0 0 280 72"
        className="mt-3 h-16 w-full"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${caption}, trending ${up ? "up" : "down"} ${Math.abs(delta).toFixed(1)} percent`}
      >
        <path d={area} className="fill-[#b5522a]/15 dark:fill-[#e7a36f]/20" />
        <path d={line} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-[#b5522a] dark:stroke-[#e7a36f]" />
      </svg>
      <p className={`text-xs ${quiet}`}>{caption}</p>
    </section>
  );
}
