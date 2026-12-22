import Image from "next/image";

const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];

type Cohort = { name: string; values: Array<number | null> };

const cohorts: Cohort[] = [
  { name: "May 4", values: [100, 62, 48, 41, 38, 36, 34, 33] },
  { name: "May 11", values: [100, 58, 44, 39, 35, 33, 31, 30] },
  { name: "May 18", values: [100, 66, 51, 45, 40, 37, 36, null] },
  { name: "May 25", values: [100, 61, 47, 42, 39, 38, null, null] },
  { name: "Jun 1", values: [100, 70, 55, 48, 44, null, null, null] },
  { name: "Jun 8", values: [100, 64, 49, 43, null, null, null, null] },
];

function shade(value: number) {
  if (value >= 80) return "bg-[#1f6a4e] text-white dark:bg-[#8fd0b4] dark:text-[#10241c]";
  if (value >= 55) return "bg-[#2f7a5c] text-white dark:bg-[#3e9a78] dark:text-[#10241c]";
  if (value >= 40) return "bg-[#9dcfb8] text-[#1d1a16] dark:bg-[#24614c] dark:text-[#f4efe6]";
  return "bg-[#d7eee4] text-[#1d1a16] dark:bg-[#1c3d32] dark:text-[#f4efe6]";
}

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type RetentionGridProps = {
  rows?: Cohort[];
};

/** Weekly cohorts and how many came back. */
export function RetentionGrid({ rows = cohorts }: RetentionGridProps) {
  return (
    <section className={shell} aria-label="Retention grid">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/retention-grid.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Retention grid</h3>
      </div>
      <div className="mt-3">
        <table className="w-full table-fixed border-separate border-spacing-0.5 text-center text-[10px] tabular-nums">
          <caption className="sr-only">Weekly cohort retention, percent returning</caption>
          <thead>
            <tr>
              <th scope="col" className={`w-12 pb-1 text-left font-medium ${quiet}`}>
                Cohort
              </th>
              {weeks.map((week) => (
                <th key={week} scope="col" className={`pb-1 font-medium ${quiet}`}>
                  {week.replace("W", "")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name}>
                <th scope="row" className="whitespace-nowrap pr-1 text-left text-[10px] font-medium">
                  {row.name}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={`${row.name}-${weeks[index]}`}
                    className={`h-6 rounded ${value === null ? "bg-[#efeae0] text-[#4f4940] dark:bg-[#2a2723] dark:text-[#c4baad]" : shade(value)}`}
                  >
                    {value === null ? "–" : value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`mt-2 text-xs ${quiet}`}>Columns are weeks 1 through 8. Empty cells have not happened yet.</p>
    </section>
  );
}
