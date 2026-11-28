import { isReading, spanText } from "./monitoring-status";

import type { TimelineIncident } from "../types/monitoring";

export interface PlacedIncident extends TimelineIncident {
  /** Start and end clipped to the window. */
  from: number;
  to: number;
  isOngoing: boolean;
  /** 1-based, in order of start. */
  number: number;
}

export interface TimelineWindow {
  startMinutes: number;
  endMinutes: number;
}

/** Window length in minutes, at least 1 so nothing divides by zero. */
export function windowLength({ startMinutes, endMinutes }: TimelineWindow): number {
  return isReading(endMinutes - startMinutes) ? Math.max(endMinutes - startMinutes, 1) : 1;
}

/** Incidents with usable times, in start order, clipped to the window and numbered. Ones outside it are left out. */
export function placeIncidents(incidents: ReadonlyArray<TimelineIncident>, window: TimelineWindow): PlacedIncident[] {
  const hasTimes = (incident: TimelineIncident) =>
    isReading(incident.startMinutes) && (incident.endMinutes === undefined || isReading(incident.endMinutes));
  return incidents
    .filter(hasTimes)
    .sort((a, b) => a.startMinutes - b.startMinutes)
    .map((incident) => {
      const from = Math.max(incident.startMinutes, window.startMinutes);
      const to = Math.min(incident.endMinutes ?? window.endMinutes, window.endMinutes);
      return { ...incident, from, to, isOngoing: incident.endMinutes === undefined, number: 0 };
    })
    .filter((incident) => incident.to > incident.from)
    .map((incident, index) => ({ ...incident, number: index + 1 }));
}

/** Minutes spent in the given state across the placed incidents. */
export function minutesIn(placed: ReadonlyArray<PlacedIncident>, status: TimelineIncident["status"]): number {
  return placed.filter((incident) => incident.status === status).reduce((sum, incident) => sum + incident.to - incident.from, 0);
}

/** "3 incidents", then how long down and degraded, for the line under the figure. */
export function incidentSummary(placed: ReadonlyArray<PlacedIncident>, downMinutes: number, degradedMinutes: number): string[] {
  return [
    placed.length === 0 ? "No incidents" : `${placed.length} ${placed.length === 1 ? "incident" : "incidents"}`,
    downMinutes ? `${spanText(downMinutes)} down` : "",
    degradedMinutes ? `${spanText(degradedMinutes)} degraded` : "",
  ].filter(Boolean);
}
