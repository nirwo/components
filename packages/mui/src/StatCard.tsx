// Copied from packages/react/src/StatCard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { ReactNode } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

export type StatChangeDirection = "up" | "down" | "flat";

export type StatChange = {
  direction: StatChangeDirection;
  /** The size of the change as shown, e.g. "12%" or "340 listens". */
  amount: string;
  /** What it is compared with, e.g. "than last week". */
  comparison?: string;
};

export type StatCardProps = {
  label: string;
  value: ReactNode;
  change?: StatChange;
  /** Words read before the amount for each direction. */
  directionLabels?: Record<StatChangeDirection, string>;
  /** Room for a small chart, such as a Sparkline. */
  children?: ReactNode;
  className?: string;
};

const DEFAULT_DIRECTION_LABELS: Record<StatChangeDirection, string> = { up: "Up", down: "Down", flat: "No change" };

const ARROW_PATHS: Record<StatChangeDirection, string> = {
  up: "M8 2.5 14 11H2Z",
  down: "M8 13.5 2 5h12Z",
  flat: "M2 6.5h12v3H2Z",
};

/** One headline number with how it moved against the previous period. */
export function StatCard({
  label,
  value,
  change,
  directionLabels = DEFAULT_DIRECTION_LABELS,
  children,
  className,
}: StatCardProps) {
  return (
    <Surface className={cx("pz-stat", className)}>
      <p className="pz-stat__label">{label}</p>
      <p className="pz-stat__value">{value}</p>
      {change ? (
        <p className="pz-stat__change">
          <span className="pz-stat__direction">
            <svg className="pz-stat__arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d={ARROW_PATHS[change.direction]} />
            </svg>
            {directionLabels[change.direction]}
            {change.direction === "flat" ? null : ` ${change.amount}`}
          </span>
          {change.comparison ? <span>{change.comparison}</span> : null}
        </p>
      ) : null}
      {children ? <div className="pz-stat__chart">{children}</div> : null}
    </Surface>
  );
}
