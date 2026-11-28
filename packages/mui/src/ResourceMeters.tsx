// Copied from packages/react/src/ResourceMeters.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { isReading, STATUS_LABEL, statusForValue } from "./monitoring/status";
import type { MonitorThresholds } from "./monitoring/status";
import { StatusGlyph } from "./StatusGlyph";

export type ResourceLine = {
  id: string;
  label: string;
  /** Amount in use. */
  used: number;
  /** Total available, in the same unit. */
  capacity: number;
  /** e.g. "GB". Shown after both numbers. */
  unit?: string;
};

export type ResourceMetersProps = {
  title: string;
  lines: ReadonlyArray<ResourceLine>;
  /** In percent of capacity. Defaults to 75 and 90. */
  thresholds?: MonitorThresholds;
  format?: (value: number) => string;
  /** List the fullest first, so the one about to run out is on top. */
  isSortedByUse?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

const DEFAULT_THRESHOLDS: MonitorThresholds = { warn: 75, critical: 90 };

/** How full each resource is, against the warning and danger marks. Bars fill in on arrival and glide to new values. */
export function ResourceMeters({
  title,
  lines,
  thresholds = DEFAULT_THRESHOLDS,
  format = String,
  isSortedByUse = false,
  headingLevel = 3,
  className,
}: ResourceMetersProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const measured = lines.map((line) => {
    const isMeasured = isReading(line.used) && isReading(line.capacity) && line.capacity > 0;
    const percent = isMeasured ? Math.min(Math.max((line.used / line.capacity) * 100, 0), 100) : 0;
    return { ...line, percent, status: isMeasured ? statusForValue(percent, thresholds) : ("unknown" as const) };
  });
  if (isSortedByUse) measured.sort((a, b) => b.percent - a.percent);
  const tight = measured.filter((line) => line.status !== "ok").map((line) => line.label);

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className={cx("pz-surface pz-widget pz-meters", className)}
      style={{ "--pz-meter-warn": `${thresholds.warn}%`, "--pz-meter-critical": `${thresholds.critical}%` } as CSSProperties}
    >
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      <p className="pz-widget__note">{tight.length ? `Running high: ${tight.join(", ")}` : "Everything has room to spare"}</p>
      <ul className="pz-meters__list">
        {measured.map((line, index) => (
          <li key={line.id} data-status={line.status} style={{ "--pz-index": index } as CSSProperties}>
            <div className="pz-meters__meta">
              <span className="pz-meters__label">
                <StatusGlyph status={line.status} isPulsing={false} />
                {line.label}
              </span>
              <span className="pz-meters__value">
                {Math.round(line.percent)}%
                <span className="pz-widget__note">
                  {" "}
                  {isReading(line.used) ? format(line.used) : "—"} / {isReading(line.capacity) ? format(line.capacity) : "—"}
                  {line.unit ? ` ${line.unit}` : ""}
                </span>
              </span>
            </div>
            <div
              className="pz-meters__track"
              role="meter"
              aria-label={line.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(line.percent)}
              aria-valuetext={`${Math.round(line.percent)}% used, ${STATUS_LABEL[line.status].toLowerCase()}`}
            >
              <span className="pz-meters__fill" style={{ "--pz-fill": line.percent / 100 } as CSSProperties} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
