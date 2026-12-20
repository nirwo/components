import Image from "next/image";

const number = new Intl.NumberFormat("en-US");

const stages = [
  { name: "Visited", count: 10000 },
  { name: "Joined", count: 4200 },
  { name: "Activated", count: 1800 },
  { name: "Paid", count: 640 },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type FunnelStepsProps = {
  items?: Array<{ name: string; count: number }>;
};

/** How a cohort thins from visit to payment. */
export function FunnelSteps({ items = stages }: FunnelStepsProps) {
  const top = items[0]?.count || 1;

  return (
    <section className={shell} aria-label="Funnel steps">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/funnel-steps.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Funnel steps</h3>
      </div>
      <ol className="mt-3 space-y-1.5">
        {items.map((stage, index) => {
          const width = Math.max(6, (stage.count / top) * 100);
          const previous = items[index - 1];
          const continued = previous ? Math.round((stage.count / previous.count) * 100) : null;
          return (
            <li key={stage.name}>
              {continued === null ? null : (
                <p className={`pt-2 text-[11px] tabular-nums ${quiet}`}>{continued}% continued</p>
              )}
              <div className="mt-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{stage.name}</span>
                <span className="font-serif tabular-nums">{number.format(stage.count)}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-[#efeae0] dark:bg-[#2a2723]" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-[#b5522a] dark:bg-[#e7a36f]"
                  style={{ width: `${width}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
