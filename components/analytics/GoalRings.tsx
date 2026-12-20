import Image from "next/image";

type Goal = { name: string; value: number; ring: string; text: string };

const goals: Goal[] = [
  { name: "Revenue", value: 72, ring: "stroke-[#b5522a] dark:stroke-[#e7a36f]", text: "text-[#b5522a] dark:text-[#e7a36f]" },
  { name: "Activation", value: 54, ring: "stroke-[#1f6a4e] dark:stroke-[#8fd0b4]", text: "text-[#1f6a4e] dark:text-[#8fd0b4]" },
  { name: "Replies", value: 81, ring: "stroke-[#1f4e78] dark:stroke-[#a9cce6]", text: "text-[#1f4e78] dark:text-[#a9cce6]" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type GoalRingsProps = {
  items?: Goal[];
};

/** Three targets nested in a single dial. */
export function GoalRings({ items = goals }: GoalRingsProps) {
  const radii = [52, 38, 24];

  return (
    <section className={shell} aria-label="Goal rings">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/goal-rings.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Goal rings</h3>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <svg
          viewBox="0 0 140 140"
          className="h-32 w-32 shrink-0"
          role="img"
          aria-label={`Nested goal progress: ${items
            .slice(0, 3)
            .map((goal) => `${goal.name} ${goal.value}%`)
            .join(", ")}`}
        >
          {items.slice(0, 3).map((goal, index) => {
            const radius = radii[index] ?? 24;
            const length = 2 * Math.PI * radius;
            const dash = (Math.max(0, Math.min(100, goal.value)) / 100) * length;
            return (
              <g key={goal.name}>
                <circle cx="70" cy="70" r={radius} fill="none" strokeWidth="8" className="stroke-[#efeae0] dark:stroke-[#2a2723]" />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${dash.toFixed(1)} ${length.toFixed(1)}`}
                  transform="rotate(-90 70 70)"
                  className={goal.ring}
                />
              </g>
            );
          })}
        </svg>
        <ul className="min-w-0 flex-1 space-y-2">
          {items.slice(0, 3).map((goal) => (
            <li key={goal.name} className="flex items-baseline justify-between gap-2">
              <span className="text-sm">{goal.name}</span>
              <span className={`font-serif text-lg tabular-nums ${goal.text}`}>{goal.value}%</span>
            </li>
          ))}
          <li className={`text-xs ${quiet}`}>Share of each quarterly target</li>
        </ul>
      </div>
    </section>
  );
}
