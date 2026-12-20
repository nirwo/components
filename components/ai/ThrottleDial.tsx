import Image from "next/image";

const number = new Intl.NumberFormat("en-US");

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function point(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
}

function arc(cx: number, cy: number, r: number, start: number, end: number) {
  const [x1, y1] = point(cx, cy, r, start);
  const [x2, y2] = point(cx, cy, r, end);
  const delta = (end - start + 360) % 360;
  const large = delta > 180 ? 1 : 0;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export type ThrottleDialProps = {
  used?: number;
  limit?: number;
  resetsIn?: string;
};

/** Requests spent inside the current rate window. */
export function ThrottleDial({
  used = 730,
  limit = 1000,
  resetsIn = "12 min",
}: ThrottleDialProps) {
  const safeLimit = limit > 0 ? limit : 1;
  const pct = Math.max(0, Math.min(1, used / safeLimit));
  const length = Math.PI * 52;
  const hot = pct >= 0.85;

  return (
    <section className={shell} aria-label="Throttle dial">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/throttle-dial.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Throttle dial</h3>
        </div>
        <p className={`text-xs ${quiet}`}>resets in {resetsIn}</p>
      </div>
      <div className="relative mx-auto mt-1 h-28 w-52">
        <svg viewBox="0 0 160 96" className="h-full w-full" role="img" aria-label={`${Math.round(pct * 100)} percent of the rate window`}>
          <path d={arc(80, 78, 52, 180, 360)} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-[#efeae0] dark:stroke-[#2a2723]" />
          <path
            d={arc(80, 78, 52, 180, 360)}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${(pct * length).toFixed(1)} ${length.toFixed(1)}`}
            className={hot ? "stroke-[#9d2c2c] dark:stroke-[#f0b0aa]" : "stroke-[#b5522a] dark:stroke-[#e7a36f]"}
          />
        </svg>
        <p className="absolute inset-x-0 bottom-0 text-center font-serif text-3xl tabular-nums leading-none">
          {Math.round(pct * 100)}
          <span className="text-lg">%</span>
        </p>
      </div>
      <p className={`mt-2 text-center text-xs tabular-nums ${quiet}`}>
        {number.format(Math.max(0, used))} of {number.format(safeLimit)} requests
        {hot ? " · near the window cap" : ""}
      </p>
    </section>
  );
}
