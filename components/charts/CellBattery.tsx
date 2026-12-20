import Image from "next/image";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type CellBatteryProps = {
  cells?: number;
  filled?: number;
  label?: string;
  hoursLeft?: number;
};

/** Charge as a row of cells. */
export function CellBattery({
  cells = 10,
  filled = 7,
  label = "Field recorder",
  hoursLeft = 4,
}: CellBatteryProps) {
  const count = Math.max(1, cells);
  const full = Math.max(0, Math.min(count, filled));
  const pct = Math.round((full / count) * 100);
  const low = pct <= 20;

  return (
    <section className={shell} aria-label="Cell battery">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/cell-battery.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Cell battery</h3>
        </div>
        <p className="font-serif text-2xl tabular-nums leading-none">{pct}%</p>
      </div>
      <div className="mt-4 flex items-center gap-1" role="img" aria-label={`${pct} percent charge, about ${hoursLeft} hours left`}>
        <div className="flex flex-1 gap-1 rounded-lg border border-[#e4dcd0] p-1 dark:border-[#34302a]">
          {Array.from({ length: count }, (_, index) => {
            const on = index < full;
            const tone = !on
              ? "bg-[#efeae0] dark:bg-[#2a2723]"
              : low
                ? "bg-[#9d2c2c] dark:bg-[#f0b0aa]"
                : "bg-[#1f6a4e] dark:bg-[#8fd0b4]";
            return <span key={index} className={`h-8 flex-1 rounded-sm ${tone}`} />;
          })}
        </div>
        <span className="h-4 w-1 rounded-r bg-[#e4dcd0] dark:bg-[#34302a]" aria-hidden="true" />
      </div>
      <p className={`mt-3 text-xs ${quiet}`}>
        {label} · about {hoursLeft} hours of capture left
      </p>
    </section>
  );
}
