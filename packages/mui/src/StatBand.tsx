// Copied from packages/react/src/StatBand.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties } from "react";

import { cx } from "./cx";

export type Stat = { value: string; label: string };

export type StatBandProps = {
  /** Three or four numbers, already formatted. */
  stats: ReadonlyArray<Stat>;
  className?: string;
};

/** A few key numbers in a ruled row. Each number is read with its label. */
export function StatBand({ stats, className }: StatBandProps) {
  return (
    <div className={cx("pz-section", "pz-stats", className)}>
      <dl className="pz-stats__list" style={{ "--pz-n": stats.length } as CSSProperties}>
        {stats.map((stat) => (
          <div key={stat.label} className="pz-stats__item">
            <dt className="pz-stats__label">{stat.label}</dt>
            <dd className="pz-stats__value">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
