// Types shared by the monitoring components. The maths and the words are not here: they come from
// the pure models in packages/html/src/monitoring-2.js, -3.js and -4.js, which the components import.

/** Health of one thing being watched. `unknown` means no reading arrived. */
export type MonitorStatus = "ok" | "warn" | "critical" | "unknown";

/** Limits for a reading. At `warn` it is degraded, at `critical` down; `direction: "below"` flips both. */
export interface MonitorThresholds {
  warn: number;
  critical: number;
  direction?: "above" | "below";
}

/** Heading levels a monitoring panel takes, as in React. */
export type MonitorHeadingLevel = 2 | 3 | 4 | 5 | 6;
