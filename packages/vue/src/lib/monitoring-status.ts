import type { MonitorStatus, MonitorThresholds } from "../types/monitoring";

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;

/** True for a real, finite number. Readings that fail this are treated as missing. */
export function isReading(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export const STATUS_LABEL: Record<MonitorStatus, string> = {
  ok: "Healthy",
  warn: "Degraded",
  critical: "Down",
  unknown: "No data",
};

const RANK: Record<MonitorStatus, number> = { ok: 0, unknown: 1, warn: 2, critical: 3 };

/** The most severe status in the list; `ok` for an empty list. */
export function worstStatus(statuses: ReadonlyArray<MonitorStatus>): MonitorStatus {
  return statuses.reduce<MonitorStatus>((worst, status) => (RANK[status] > RANK[worst] ? status : worst), "ok");
}

/** Most severe first, so a list leads with what needs attention. */
export function compareSeverity(a: MonitorStatus, b: MonitorStatus): number {
  return RANK[b] - RANK[a];
}

/** The status a reading has against its limits; `unknown` when there is no reading. */
export function statusForValue(value: number | null | undefined, thresholds?: MonitorThresholds): MonitorStatus {
  if (!isReading(value)) return "unknown";
  if (!thresholds) return "ok";
  const isBelow = thresholds.direction === "below";
  const breaches = (limit: number) => (isBelow ? value <= limit : value >= limit);
  if (breaches(thresholds.critical)) return "critical";
  if (breaches(thresholds.warn)) return "warn";
  return "ok";
}

/** Minutes since midnight as "HH:MM", the same on server and client. */
export function clockTime(minutes: number): string {
  if (!Number.isFinite(minutes)) return "--:--";
  const wrapped = ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(wrapped / MINUTES_PER_HOUR);
  return `${String(hours).padStart(2, "0")}:${String(wrapped % MINUTES_PER_HOUR).padStart(2, "0")}`;
}

/** "45 min", "2 h 5 min". */
export function spanText(minutes: number): string {
  const whole = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  if (whole < MINUTES_PER_HOUR) return `${whole} min`;
  const hours = Math.floor(whole / MINUTES_PER_HOUR);
  const rest = whole % MINUTES_PER_HOUR;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}
