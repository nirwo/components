import Image from "next/image";

type Meter = { name: string; used: number; detail: string };

const meters: Meter[] = [
  { name: "Storage", used: 72, detail: "720 GB of 1 TB" },
  { name: "Seats", used: 46, detail: "23 of 50" },
  { name: "Webhooks", used: 88, detail: "88 of 100" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type UsageStackProps = {
  items?: Meter[];
  cautionAt?: number;
};

/** Storage, seats, and webhooks against their caps. */
export function UsageStack({ items = meters, cautionAt = 80 }: UsageStackProps) {
  return (
    <section className={shell} aria-label="Usage stack">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/usage-stack.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Usage stack</h3>
        </div>
        <p className={`text-xs tabular-nums ${quiet}`}>Caution at {cautionAt}%</p>
      </div>
      <ul className="mt-4 space-y-3">
        {items.map((item) => {
          const value = Math.max(0, Math.min(100, item.used));
          const hot = value >= cautionAt;
          return (
            <li key={item.name}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{item.name}</span>
                <span className={`text-xs tabular-nums ${quiet}`}>{item.detail}</span>
              </div>
              <div
                className="relative mt-1.5 h-2.5 rounded-full bg-[#efeae0] dark:bg-[#2a2723]"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={value}
                aria-label={`${item.name} ${value} percent`}
              >
                <span
                  className="absolute top-0 h-full w-px bg-[#1d1a16]/30 dark:bg-[#f4efe6]/40"
                  style={{ left: `${cautionAt}%` }}
                  aria-hidden="true"
                />
                <span
                  className={`block h-full rounded-full ${hot ? "bg-[#9d2c2c] dark:bg-[#f0b0aa]" : "bg-[#1f6a4e] dark:bg-[#8fd0b4]"}`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
