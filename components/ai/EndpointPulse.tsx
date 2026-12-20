import Image from "next/image";

type Health = "steady" | "slow" | "down";

type Endpoint = {
  name: string;
  path: string;
  ms: number;
  state: Health;
  trace: number[];
};

const endpoints: Endpoint[] = [
  { name: "Gateway", path: "cedar.api", ms: 42, state: "steady", trace: [1, 1, 1, 1, 1, 0.85, 1, 1, 1, 1, 1, 1] },
  { name: "Sessions", path: "auth.cedar", ms: 88, state: "steady", trace: [1, 1, 0.7, 1, 1, 1, 1, 0.9, 1, 1, 1, 1] },
  { name: "Ledger", path: "ledger.cedar", ms: 240, state: "slow", trace: [1, 0.55, 0.4, 0.8, 1, 0.45, 0.7, 1, 0.6, 0.85, 1, 0.5] },
  { name: "Mailer", path: "mail.cedar", ms: 0, state: "down", trace: [1, 1, 0.8, 0.3, 0, 0, 0, 0.15, 0, 0, 0, 0] },
];

const stateCopy: Record<Health, { label: string; dot: string; text: string }> = {
  steady: {
    label: "Steady",
    dot: "bg-[#1f6a4e] dark:bg-[#8fd0b4]",
    text: "text-[#1f6a4e] dark:text-[#8fd0b4]",
  },
  slow: {
    label: "Slow",
    dot: "bg-[#8a6a3b] dark:bg-[#e0c48a]",
    text: "text-[#8a6a3b] dark:text-[#e0c48a]",
  },
  down: {
    label: "Down",
    dot: "bg-[#9d2c2c] dark:bg-[#f0b0aa]",
    text: "text-[#9d2c2c] dark:text-[#f0b0aa]",
  },
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type EndpointPulseProps = {
  items?: Endpoint[];
};

/** Health, latency, and a short uptime trace for each lane. */
export function EndpointPulse({ items = endpoints }: EndpointPulseProps) {
  return (
    <section className={shell} aria-label="Endpoint pulse">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/endpoint-pulse.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Endpoint pulse</h3>
        </div>
        <p className={`text-xs ${quiet}`}>Last hour</p>
      </div>
      <ul className="mt-3 divide-y divide-[#e4dcd0] dark:divide-[#34302a]">
        {items.map((item) => {
          const tone = stateCopy[item.state];
          return (
            <li key={item.name} className="flex items-center gap-3 py-2.5">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium">{item.name}</span>
                  <span className={`font-serif text-sm tabular-nums ${tone.text}`}>
                    {item.state === "down" ? "—" : `${item.ms} ms`}
                  </span>
                </span>
                <span className="mt-1 flex items-center justify-between gap-2">
                  <span className={`truncate text-xs ${quiet}`}>{item.path}</span>
                  <span className={`text-[11px] font-medium ${tone.text}`}>{tone.label}</span>
                </span>
              </span>
              <span
                className="flex h-7 w-16 items-end gap-px"
                role="img"
                aria-label={`${item.name} uptime trace`}
              >
                {item.trace.map((bar, index) => (
                  <span
                    key={`${item.name}-${index}`}
                    className={`w-full rounded-[1px] ${bar < 0.35 ? "bg-[#9d2c2c] dark:bg-[#f0b0aa]" : "bg-[#1f6a4e] dark:bg-[#8fd0b4]"}`}
                    style={{ height: `${Math.max(12, bar * 100)}%`, opacity: 0.45 + bar * 0.55 }}
                  />
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
