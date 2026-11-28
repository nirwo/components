/*
 * Monitoring models, part three: the incident timeline and the alert feed. Pure, like
 * monitoring-2.js: the same numbers and words as the React components.
 */
import { clockTime, isReading, spanText, STATUS_LABEL } from "./monitoring-2.js";

const PERCENT = 100;
const TICK_COUNT = 5;
const PERCENT_DIGITS = 2;

const SEVERITIES = ["critical", "warn", "info"];
const SEVERITY_ORDER = { critical: 0, warn: 1, info: 2 };
export const SEVERITY_STATUS = { critical: "critical", warn: "warn", info: "unknown" };
export const SEVERITY_LABEL = { critical: "Critical", warn: "Warning", info: "Info" };

function placeIncidents(incidents, startMinutes, endMinutes) {
  return incidents
    .filter((incident) => isReading(incident.startMinutes) && (incident.endMinutes === undefined || isReading(incident.endMinutes)))
    .sort((a, b) => a.startMinutes - b.startMinutes)
    .map((incident) => ({
      ...incident,
      from: Math.max(incident.startMinutes, startMinutes),
      to: Math.min(incident.endMinutes ?? endMinutes, endMinutes),
      isOngoing: incident.endMinutes === undefined,
    }))
    .filter((incident) => incident.to > incident.from)
    .map((incident, index) => ({ ...incident, number: index + 1 }));
}

/**
 * Everything an IncidentTimeline shows below its title.
 * @param {{ startMinutes: number, endMinutes: number, incidents: ReadonlyArray<{ id: string, title: string, status: "warn" | "critical", startMinutes: number, endMinutes?: number }> }} props
 */
export function timelineModel({ startMinutes, endMinutes, incidents }) {
  const windowMinutes = isReading(endMinutes - startMinutes) ? Math.max(endMinutes - startMinutes, 1) : 1;
  const placed = placeIncidents(incidents, startMinutes, endMinutes);
  const minutesIn = (status) => placed.filter((incident) => incident.status === status).reduce((sum, incident) => sum + incident.to - incident.from, 0);
  const down = minutesIn("critical");
  const degraded = minutesIn("warn");
  const ongoing = placed.find((incident) => incident.isOngoing);
  const summary = [
    placed.length === 0 ? "No incidents" : `${placed.length} ${placed.length === 1 ? "incident" : "incidents"}`,
    down ? `${spanText(down)} down` : "",
    degraded ? `${spanText(degraded)} degraded` : "",
  ].filter(Boolean);
  const at = (minutes) => `${((minutes - startMinutes) / windowMinutes) * PERCENT}%`;
  return {
    glyph: { status: ongoing ? ongoing.status : "ok", label: ongoing ? `${STATUS_LABEL[ongoing.status]} now` : "Healthy now" },
    figure: `${Math.max(0, PERCENT - ((down + degraded) / windowMinutes) * PERCENT).toFixed(PERCENT_DIGITS)}%`,
    note: `healthy · ${summary.join(" · ")}`,
    ticks: Array.from({ length: TICK_COUNT }, (_, index) =>
      index === TICK_COUNT - 1 ? "Now" : clockTime(startMinutes + (windowMinutes * index) / (TICK_COUNT - 1)),
    ),
    incidents: placed.map((incident, index) => ({
      ...incident,
      index,
      start: at(incident.from),
      size: `max(6px, ${((incident.to - incident.from) / windowMinutes) * PERCENT}%)`,
      detail: `${STATUS_LABEL[incident.status]} · ${clockTime(incident.from)}–${incident.isOngoing ? "now" : clockTime(incident.to)} · ${spanText(incident.to - incident.from)}`,
    })),
  };
}

/**
 * The order and the counts of an AlertFeed: open alerts first, most severe on top.
 * @param {ReadonlyArray<{ id: string, severity: "critical" | "warn" | "info", isAcknowledged?: boolean }>} alerts
 */
export function alertsModel(alerts) {
  const sorted = [...alerts].sort(
    (a, b) => Number(Boolean(a.isAcknowledged)) - Number(Boolean(b.isAcknowledged)) || SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
  const open = alerts.filter((alert) => !alert.isAcknowledged);
  const counts = SEVERITIES.map((severity) => ({ severity, count: open.filter((alert) => alert.severity === severity).length }));
  const listed = counts.filter((entry) => entry.count).map((entry) => `${entry.count} ${SEVERITY_LABEL[entry.severity].toLowerCase()}`);
  return { sorted, counts, openText: open.length === 0 ? "No open alerts" : `${open.length} open: ${listed.join(", ")}` };
}
