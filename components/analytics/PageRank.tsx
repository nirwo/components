import Image from "next/image";

const number = new Intl.NumberFormat("en-US");

const pages = [
  { path: "/cedar/overview", views: 8420 },
  { path: "/pricing", views: 6130 },
  { path: "/docs/tokens", views: 4480 },
  { path: "/changelog", views: 2910 },
  { path: "/login", views: 1860 },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type PageRankProps = {
  items?: Array<{ path: string; views: number }>;
};

/** The paths people actually open. */
export function PageRank({ items = pages }: PageRankProps) {
  const max = Math.max(...items.map((item) => item.views), 1);

  return (
    <section className={shell} aria-label="Page rank">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/page-rank.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Page rank</h3>
      </div>
      <ol className="mt-3 space-y-2.5">
        {items.map((item, index) => (
          <li key={item.path}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                <span className={`mr-2 font-serif tabular-nums ${quiet}`}>{index + 1}</span>
                {item.path}
              </span>
              <span className="shrink-0 font-serif tabular-nums">{number.format(item.views)}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-[#efeae0] dark:bg-[#2a2723]" aria-hidden="true">
              <div
                className="h-full rounded-full bg-[#1f6a4e] dark:bg-[#8fd0b4]"
                style={{ width: `${(item.views / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
