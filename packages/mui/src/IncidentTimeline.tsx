// Copied from packages/react/src/IncidentTimeline.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { clockTime, isReading, spanText, STATUS_LABEL } from "./monitoring/status";
import { StatusGlyph } from "./StatusGlyph";

const TICK_COUNT = 5;
const PERCENT_DIGITS = 2;

export type TimelineIncident = {
  id: string;
  title: string;
  status: "warn" | "critical";
  /** Minutes since midnight, on the same clock as `startMinutes`. */
  startMinutes: number;
  /** Leave out while it is still going on; it then runs to the end of the window and pulses. */
  endMinutes?: number;
};

export type IncidentTimelineProps = {
  title: string;
  /** Start of the window in minutes since midnight. May be negative for the previous day. */
  startMinutes: number;
  /** End of the window, which is "now" on the track. */
  endMinutes: number;
  incidents: ReadonlyArray<TimelineIncident>;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/**
 * One track across a window of time, healthy unless an incident sits on it. Incidents are
 * numbered on the track and listed underneath; one still going on pulses at the "now" end.
 */
export function IncidentTimeline({
  title,
  startMinutes,
  endMinutes,
  incidents,
  headingLevel = 3,
  className,
}: IncidentTimelineProps) {
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const windowMinutes = isReading(endMinutes - startMinutes) ? Math.max(endMinutes - startMinutes, 1) : 1;
  const placed = incidents
    .filter((incident) => isReading(incident.startMinutes) && (incident.endMinutes === undefined || isReading(incident.endMinutes)))
    .sort((a, b) => a.startMinutes - b.startMinutes)
    .map((incident) => {
      const from = Math.max(incident.startMinutes, startMinutes);
      const to = Math.min(incident.endMinutes ?? endMinutes, endMinutes);
      return { ...incident, from, to, isOngoing: incident.endMinutes === undefined };
    })
    .filter((incident) => incident.to > incident.from)
    .map((incident, index) => ({ ...incident, number: index + 1 }));
  const minutesIn = (status: TimelineIncident["status"]) =>
    placed.filter((incident) => incident.status === status).reduce((sum, incident) => sum + incident.to - incident.from, 0);
  const downMinutes = minutesIn("critical");
  const degradedMinutes = minutesIn("warn");
  const healthyPercent = Math.max(0, 100 - ((downMinutes + degradedMinutes) / windowMinutes) * 100);
  const ongoing = placed.find((incident) => incident.isOngoing);
  const summary = [
    placed.length === 0 ? "No incidents" : `${placed.length} ${placed.length === 1 ? "incident" : "incidents"}`,
    downMinutes ? `${spanText(downMinutes)} down` : "",
    degradedMinutes ? `${spanText(degradedMinutes)} degraded` : "",
  ].filter(Boolean);
  const ticks = Array.from({ length: TICK_COUNT }, (_, index) => startMinutes + (windowMinutes * index) / (TICK_COUNT - 1));
  const at = (minutes: number) => `${((minutes - startMinutes) / windowMinutes) * 100}%`;

  return (
    <div role="group" aria-labelledby={titleId} className={cx("pz-surface pz-widget pz-incidents", className)}>
      <div className="pz-widget__head">
        <Heading id={titleId} className="pz-widget__title">
          {title}
        </Heading>
        <StatusGlyph
          status={ongoing ? ongoing.status : "ok"}
          label={ongoing ? `${STATUS_LABEL[ongoing.status]} now` : "Healthy now"}
          isLabelShown
        />
      </div>
      <div>
        <p className="pz-widget__figure">{healthyPercent.toFixed(PERCENT_DIGITS)}%</p>
        <p className="pz-widget__note">healthy · {summary.join(" · ")}</p>
      </div>

      <div className="pz-incidents__track" aria-hidden="true">
        {placed.map((incident, index) => (
          <span
            key={incident.id}
            className="pz-incidents__span"
            data-status={incident.status}
            data-ongoing={incident.isOngoing ? "" : undefined}
            style={
              {
                insetInlineStart: at(incident.from),
                inlineSize: `max(6px, ${((incident.to - incident.from) / windowMinutes) * 100}%)`,
                "--pz-index": index,
              } as CSSProperties
            }
          >
            <span className="pz-incidents__pin">{incident.number}</span>
          </span>
        ))}
        <span className="pz-incidents__now" />
      </div>
      <div className="pz-incidents__ticks" aria-hidden="true">
        {ticks.map((minutes, index) => (
          <span key={index}>{index === TICK_COUNT - 1 ? "Now" : clockTime(minutes)}</span>
        ))}
      </div>

      {placed.length > 0 ? (
        <ol className="pz-incidents__list">
          {placed.map((incident) => (
            <li key={incident.id} data-status={incident.status}>
              <span className="pz-incidents__number" aria-hidden="true">
                {incident.number}
              </span>
              <span className="pz-incidents__title">{incident.title}</span>
              <span className="pz-widget__note">
                {STATUS_LABEL[incident.status]} · {clockTime(incident.from)}–
                {incident.isOngoing ? "now" : clockTime(incident.to)} · {spanText(incident.to - incident.from)}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
