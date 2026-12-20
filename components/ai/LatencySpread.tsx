import Image from "next/image";

type Marker = { name: string; value: number };

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type LatencySpreadProps = {
  p50?: number;
  p95?: number;
  p99?: number;
  target?: number;
  scale?: number;
};

/** p50, p95, and p99 against a promise line. */
export function LatencySpread({
  p50 = 82,
  p95 = 210,
  p99 = 340,
  target = 250,
  scale = 400,
}: LatencySpreadProps) {
  const safeScale = scale > 0 ? scale : 1;
  const markers: Marker[] = [
    { name: "p50", value: p50 },
    { name: "p95", value: p95 },
    { name: "p99", value: p99 },
  ];
  const inside = p95 <= target;

  return (
    <section className={shell} aria-label="Latency spread">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/latency-spread.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Latency spread</h3>
        </div>
        <p className={`text-xs ${inside ? "text-[#1f6a4e] dark:text-[#8fd0b4]" : "text-[#9d2c2c] dark:text-[#f0b0aa]"}`}>
          {inside ? "Inside the promise" : "Past the promise"}
        </p>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {markers.map((marker) => (
          <div key={marker.name}>
            <dt className={`text-[11px] uppercase tracking-[0.14em] ${quiet}`}>{marker.name}</dt>
            <dd className="font-serif text-2xl tabular-nums leading-tight">
              {marker.value}
              <span className={`ml-1 font-sans text-xs ${quiet}`}>ms</span>
            </dd>
          </div>
        ))}
      </dl>
      <div
        className="relative mt-4 h-3 rounded-full bg-[#efeae0] dark:bg-[#2a2723]"
        role="img"
        aria-label={`p50 ${p50} milliseconds, p95 ${p95} milliseconds, p99 ${p99} milliseconds, target ${target} milliseconds`}
      >
        <span
          className="absolute top-[-4px] h-5 w-px border-l border-dashed border-[#1d1a16] dark:border-[#f4efe6]"
          style={{ left: `${Math.min(100, (target / safeScale) * 100)}%` }}
          aria-hidden="true"
        />
        {markers.map((marker) => (
          <span
            key={marker.name}
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#fffcf6] bg-[#b5522a] dark:border-[#1d1b17] dark:bg-[#e7a36f]"
            style={{ left: `${Math.min(100, (marker.value / safeScale) * 100)}%` }}
            aria-hidden="true"
          />
        ))}
      </div>
      <p className={`mt-3 text-xs tabular-nums ${quiet}`}>Dashed mark is the {target} ms p95 promise. Scale ends at {safeScale} ms.</p>
    </section>
  );
}
