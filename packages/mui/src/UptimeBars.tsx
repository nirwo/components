// Copied from packages/react/src/UptimeBars.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";

import { cx } from "./cx";
import { Surface } from "./Surface";

const PERCENT_DIGITS = 2;
const LEGEND: ReadonlyArray<{ state: UptimeDayState; label: string }> = [
  { state: "ok", label: "Fine" },
  { state: "degraded", label: "Degraded" },
  { state: "down", label: "Down" },
];

export type UptimeDayState = "ok" | "degraded" | "down";

export type UptimeService = { id: string; name: string; days: ReadonlyArray<UptimeDayState> };

export type UptimeBarsProps = {
  title: string;
  /** Measured uptime across all services, 0 to 100. */
  uptimePercent: number;
  /** Completes "uptime ...", e.g. "over the last 30 days". */
  periodText: string;
  /** One row per service, days oldest first. */
  services: ReadonlyArray<UptimeService>;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

function summarise(days: ReadonlyArray<UptimeDayState>): string {
  const downCount = days.filter((day) => day === "down").length;
  const degradedCount = days.filter((day) => day === "degraded").length;
  if (downCount + degradedCount === 0) return `No incidents in ${days.length} days`;
  const parts = [downCount ? `${downCount} down` : "", degradedCount ? `${degradedCount} degraded` : ""];
  return `${parts.filter(Boolean).join(", ")} in ${days.length} days`;
}

/** Status history panel: overall uptime, then a row of day bars per service with a written summary. */
export function UptimeBars({
  title,
  uptimePercent,
  periodText,
  services,
  headingLevel = 3,
  emptyText = "No services are being monitored yet.",
  className,
}: UptimeBarsProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      <div>
        <p className="pz-widget__figure">{uptimePercent.toFixed(PERCENT_DIGITS)}%</p>
        <p className="pz-widget__note">uptime {periodText}</p>
      </div>
      {services.length === 0 ? <p className="pz-widget__empty">{emptyText}</p> : null}
      <ul className="pz-uptime__rows">
        {services.map((service) => (
          <li key={service.id}>
            <div className="pz-uptime__meta">
              <span className="pz-uptime__name">{service.name}</span>
              <span className="pz-widget__note">{summarise(service.days)}</span>
            </div>
            <div className="pz-uptime__bars" aria-hidden="true">
              {service.days.map((day, index) => (
                <span key={index} className="pz-uptime__bar" data-state={day} />
              ))}
            </div>
          </li>
        ))}
      </ul>
      {services.length > 0 ? (
        <ul className="pz-uptime__legend">
          {LEGEND.map((entry) => (
            <li key={entry.state}>
              <span className="pz-uptime__bar" data-state={entry.state} aria-hidden="true" />
              {entry.label}
            </li>
          ))}
        </ul>
      ) : null}
    </Surface>
  );
}
