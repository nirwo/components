import Image from "next/image";

const days = ["M", "T", "W", "T", "F", "S", "S", "M", "T", "W", "T", "F", "S", "S"];
const done = [true, true, true, false, true, true, true, true, true, true, true, true, true, false];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type StreakCalendarProps = {
  labels?: string[];
  marks?: boolean[];
  streak?: number;
  todayIndex?: number;
};

/** Two weeks of showing up. */
export function StreakCalendar({
  labels = days,
  marks = done,
  streak = 6,
  todayIndex = 12,
}: StreakCalendarProps) {
  return (
    <section className={shell} aria-label="Streak calendar">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/streak-calendar.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Streak calendar</h3>
        </div>
        <p className="font-serif text-2xl tabular-nums leading-none">
          {streak}
          <span className={`ml-1 font-sans text-xs ${quiet}`}>days</span>
        </p>
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-1.5">
        {labels.map((label, index) => {
          const marked = marks[index] ?? false;
          const today = index === todayIndex;
          return (
            <li key={`${label}-${index}`} className="text-center">
              <span className={`block text-[10px] uppercase ${quiet}`}>{label}</span>
              <span
                role="img"
                className={`mx-auto mt-1 flex h-7 w-7 items-center justify-center rounded-full text-[10px] ${
                  marked
                    ? "bg-[#1f6a4e] text-white dark:bg-[#8fd0b4] dark:text-[#10241c]"
                    : "bg-[#efeae0] dark:bg-[#2a2723]"
                } ${today ? "ring-2 ring-[#b5522a] ring-offset-2 ring-offset-[#fffcf6] dark:ring-[#e7a36f] dark:ring-offset-[#1d1b17]" : ""}`}
                aria-label={`${marked ? "Showed up" : "Missed"}${today ? ", today" : ""}`}
              >
                {marked ? "●" : ""}
              </span>
            </li>
          );
        })}
      </ol>
      <p className={`mt-3 text-xs ${quiet}`}>The ring is today. Filled days count toward the streak.</p>
    </section>
  );
}
