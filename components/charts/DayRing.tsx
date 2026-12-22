import Image from "next/image";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function at(hour: number, radius: number) {
  const deg = ((hour / 24) * 360 - 90) * (Math.PI / 180);
  return [100 + radius * Math.cos(deg), 100 + radius * Math.sin(deg)] as const;
}

function clock(hour: number) {
  return `${String(hour).padStart(2, "0")}:00`;
}

export type DayRingProps = {
  startHour?: number;
  endHour?: number;
  nowHour?: number;
};

/** A focus span drawn around the clock. */
export function DayRing({ startHour = 9, endHour = 17, nowHour = 14 }: DayRingProps) {
  const radius = 68;
  const circ = 2 * Math.PI * radius;
  const start = ((startHour % 24) + 24) % 24;
  const end = ((endHour % 24) + 24) % 24;
  const span = ((end - start + 24) % 24) / 24;
  const [nx, ny] = at(nowHour % 24, radius);
  const marks = [0, 6, 12, 18];

  return (
    <section className={shell} aria-label="Day ring">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/day-ring.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Day ring</h3>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <svg viewBox="0 0 200 200" className="h-36 w-36 shrink-0" role="img" aria-label={`Focus from ${clock(start)} to ${clock(end)}, now ${clock(nowHour % 24)}`}>
          <circle cx="100" cy="100" r={radius} fill="none" strokeWidth="12" className="stroke-[#efeae0] dark:stroke-[#2a2723]" />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(span * circ).toFixed(1)} ${circ.toFixed(1)}`}
            strokeDashoffset={((-start / 24) * circ).toFixed(1)}
            transform="rotate(-90 100 100)"
            className="stroke-[#b5522a] dark:stroke-[#e7a36f]"
          />
          {marks.map((hour) => {
            const [x, y] = at(hour, 48);
            return (
              <text
                key={hour}
                x={x.toFixed(1)}
                y={(y + 3).toFixed(1)}
                textAnchor="middle"
                fontSize="9"
                className="fill-[#4f4940] dark:fill-[#c4baad]"
              >
                {hour}
              </text>
            );
          })}
          <circle cx={nx} cy={ny} r="6" className="fill-[#1d1a16] dark:fill-[#f4efe6]" />
        </svg>
        <div>
          <p className="font-serif text-2xl tabular-nums leading-tight">
            {clock(start)}
            <span className={`mx-1 font-sans text-sm ${quiet}`}>to</span>
            {clock(end)}
          </p>
          <p className={`mt-1 text-xs tabular-nums ${quiet}`}>Now {clock(nowHour % 24)}. The arc is the focus span.</p>
        </div>
      </div>
    </section>
  );
}
