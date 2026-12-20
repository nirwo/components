import Image from "next/image";

const sources = [
  { name: "Search", value: 42, bar: "bg-[#b5522a] dark:bg-[#e7a36f]" },
  { name: "Typed", value: 28, bar: "bg-[#1f6a4e] dark:bg-[#8fd0b4]" },
  { name: "Shared", value: 18, bar: "bg-[#1f4e78] dark:bg-[#a9cce6]" },
  { name: "Mail", value: 12, bar: "bg-[#8a6a3b] dark:bg-[#e0c48a]" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type SourceSplitProps = {
  items?: Array<{ name: string; value: number; bar: string }>;
};

/** Search, typed, shared, and mail, in one bar. */
export function SourceSplit({ items = sources }: SourceSplitProps) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;

  return (
    <section className={shell} aria-label="Source split">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/source-split.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Source split</h3>
        </div>
        <p className={`text-xs ${quiet}`}>This week</p>
      </div>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full" role="img" aria-label="Traffic sources">
        {items.map((item) => (
          <div key={item.name} className={item.bar} style={{ width: `${(item.value / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.name} className="flex items-center gap-2 text-sm">
            <span className={`h-2.5 w-2.5 rounded-full ${item.bar}`} aria-hidden="true" />
            <span className="flex-1">{item.name}</span>
            <span className="font-serif tabular-nums">{Math.round((item.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
