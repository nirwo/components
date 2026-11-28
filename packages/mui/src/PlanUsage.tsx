// Copied from packages/react/src/PlanUsage.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { ReactNode } from "react";

import { Badge } from "./Badge";
import { cx } from "./cx";
import { Meter } from "./Meter";
import { Surface } from "./Surface";

/** Matches the point at which Meter switches to its "nearly full" reading. */
const NEAR_LIMIT_RATIO = 0.9;

export type PlanUsageLine = {
  id: string;
  label: string;
  used: number;
  limit: number;
  /** Shown after the numbers, e.g. "GB". */
  unit?: string;
};

export type PlanUsageProps = {
  title: string;
  /** Name of the current plan, shown beside the title. */
  planName?: string;
  lines: ReadonlyArray<PlanUsageLine>;
  format?: (value: number) => string;
  /** Usually an upgrade button. */
  action?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

function isNearLimit(line: PlanUsageLine): boolean {
  return line.limit > 0 && line.used / line.limit >= NEAR_LIMIT_RATIO;
}

function summarise(lines: ReadonlyArray<PlanUsageLine>): string {
  const near = lines.filter(isNearLimit).map((line) => line.label);
  if (near.length === 0) return "Everything is well within your plan.";
  if (near.length === 1) return `${near[0]} is close to its limit.`;
  return `${near.length} of ${lines.length} are close to their limits: ${near.join(", ")}.`;
}

/** Usage against plan limits, saying in words which lines are running out, with room for an upgrade action. */
export function PlanUsage({
  title,
  planName,
  lines,
  format = String,
  action,
  headingLevel = 3,
  emptyText = "Nothing on this plan is metered.",
  className,
}: PlanUsageProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const readingOf = (line: PlanUsageLine) =>
    `${format(line.used)} of ${format(line.limit)}${line.unit ? ` ${line.unit}` : ""}`;

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <div className="pz-widget__head">
        <Heading id={titleId} className="pz-widget__title">
          {title}
        </Heading>
        {planName ? <Badge tone="primary">{planName}</Badge> : null}
      </div>
      <p className="pz-widget__note">{lines.length === 0 ? emptyText : summarise(lines)}</p>
      <ul className="pz-plan__lines">
        {lines.map((line) => (
          <li key={line.id}>
            <Meter label={line.label} value={line.used} max={line.limit} valueText={readingOf(line)} />
          </li>
        ))}
      </ul>
      {action ? <div className="pz-widget__action">{action}</div> : null}
    </Surface>
  );
}
