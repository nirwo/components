/** Heading levels a monitoring panel title can take. */
export type MonitorHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** Health of one thing being watched. `unknown` means no reading arrived. */
export type MonitorStatus = "ok" | "warn" | "critical" | "unknown";

/** Limits for a reading. Above `warn` is degraded, above `critical` is down; `direction: "below"` flips both. */
export interface MonitorThresholds {
  warn: number;
  critical: number;
  direction?: "above" | "below";
}

export interface HeadlineService {
  id: string;
  name: string;
  status: MonitorStatus;
}

export interface TimeSeriesPoint {
  /** Axis and readout label, e.g. "14:05". */
  label: string;
  value: number;
}

export interface ResourceLine {
  id: string;
  label: string;
  /** Amount in use. */
  used: number;
  /** Total available, in the same unit. */
  capacity: number;
  /** e.g. "GB". Shown after both numbers. */
  unit?: string;
}

export interface ServiceNode {
  id: string;
  label: string;
  status: MonitorStatus;
  /** Left to right, from 0: callers on the left, what they depend on to the right. */
  column: number;
  /** A short reading under the name, e.g. "42 ms". */
  metric?: string;
}

/** `from` calls `to`, so trouble at `to` reaches `from`. */
export interface ServiceLink {
  from: string;
  to: string;
}

export interface TimelineIncident {
  id: string;
  title: string;
  status: "warn" | "critical";
  /** Minutes since midnight, on the same clock as `startMinutes`. */
  startMinutes: number;
  /** Leave out while it is still going on; it then runs to the end of the window and pulses. */
  endMinutes?: number;
}

export type AlertSeverity = "critical" | "warn" | "info";

export interface MonitorAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  /** Where it fired, e.g. "payments-api · eu-west-1". */
  source: string;
  /** e.g. "2 min ago". */
  timeText: string;
  isAcknowledged?: boolean;
}
