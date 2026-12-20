import Image from "next/image";

const number = new Intl.NumberFormat("en-US");

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type TokenBudgetProps = {
  prompt?: number;
  completion?: number;
  system?: number;
  limit?: number;
  label?: string;
};

/** Prompt, completion, and system tokens against a daily ceiling. */
export function TokenBudget({
  prompt = 18420,
  completion = 9630,
  system = 2410,
  limit = 40000,
  label = "Cedar model · today",
}: TokenBudgetProps) {
  const safeLimit = limit > 0 ? limit : 1;
  const used = Math.max(0, prompt) + Math.max(0, completion) + Math.max(0, system);
  const pct = Math.min(100, Math.round((used / safeLimit) * 100));
  const segments = [
    { name: "Prompt", value: Math.max(0, prompt), bar: "bg-[#b5522a] dark:bg-[#e7a36f]" },
    { name: "Completion", value: Math.max(0, completion), bar: "bg-[#1f6a4e] dark:bg-[#8fd0b4]" },
    { name: "System", value: Math.max(0, system), bar: "bg-[#8a6a3b] dark:bg-[#e0c48a]" },
  ];

  return (
    <section className={shell} aria-label="Token budget">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/token-budget.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Token budget</h3>
        </div>
        <p className={`text-xs ${quiet}`}>{label}</p>
      </div>
      <p className="mt-3 font-serif text-3xl tabular-nums leading-none">
        {number.format(used)}
        <span className={`ml-2 font-sans text-sm ${quiet}`}>/ {number.format(safeLimit)}</span>
      </p>
      <div
        className="mt-4 flex h-3 overflow-hidden rounded-full bg-[#efeae0] dark:bg-[#2a2723]"
        role="img"
        aria-label={`${pct} percent of the token budget is used`}
      >
        {segments.map((segment) => (
          <div
            key={segment.name}
            className={`${segment.bar} h-full`}
            style={{ width: `${(segment.value / safeLimit) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2 text-xs">
        {segments.map((segment) => (
          <li key={segment.name} className="min-w-0">
            <span className="flex items-center gap-1.5">
              <span className={`h-2 w-2 shrink-0 rounded-full ${segment.bar}`} aria-hidden="true" />
              <span className={`truncate ${quiet}`}>{segment.name}</span>
            </span>
            <span className="mt-1 block font-serif text-sm tabular-nums">{number.format(segment.value)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
