import Image from "next/image";

const number = new Intl.NumberFormat("en-US");

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type PointsRailProps = {
  points?: number;
  goal?: number;
  reward?: string;
  marks?: number[];
};

/** Progress toward the next reward. */
export function PointsRail({
  points = 740,
  goal = 1000,
  reward = "Linen pin",
  marks = [250, 500, 750, 1000],
}: PointsRailProps) {
  const safeGoal = goal > 0 ? goal : 1;
  const pct = Math.max(0, Math.min(100, (points / safeGoal) * 100));
  const left = Math.max(0, safeGoal - points);

  return (
    <section className={shell} aria-label="Points rail">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/points-rail.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Points rail</h3>
        </div>
        <p className="font-serif text-2xl tabular-nums leading-none">{number.format(points)}</p>
      </div>
      <div
        className="relative mt-4 h-3 rounded-full bg-[#efeae0] dark:bg-[#2a2723]"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={safeGoal}
        aria-valuenow={Math.min(points, safeGoal)}
        aria-label={`${points} of ${safeGoal} points toward ${reward}`}
      >
        <span className="block h-full rounded-full bg-[#b5522a] dark:bg-[#e7a36f]" style={{ width: `${pct}%` }} />
        {marks.map((mark) => (
          <span
            key={mark}
            className="absolute top-[-3px] h-5 w-px bg-[#1d1a16]/25 dark:bg-[#f4efe6]/30"
            style={{ left: `${Math.min(100, (mark / safeGoal) * 100)}%` }}
            aria-hidden="true"
          />
        ))}
      </div>
      <div className={`mt-2 flex justify-between text-[10px] tabular-nums ${quiet}`}>
        {marks.map((mark) => (
          <span key={mark}>{number.format(mark)}</span>
        ))}
      </div>
      <p className={`mt-2 text-xs tabular-nums ${quiet}`}>
        {left === 0 ? `${reward} is unlocked.` : `${number.format(left)} points to the ${reward}.`}
      </p>
    </section>
  );
}
