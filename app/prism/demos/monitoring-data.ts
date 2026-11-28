import type { MonitorAlert, MonitorStatus, ServiceLink, TimelineIncident, TimeSeriesPoint } from "@prism/react";

/** The demo tells one story: Tideline's payments provider starts failing, and checkout goes with it. */
export const SERVICE_NAMES = [
  ["web", "Web app"],
  ["mobile", "Mobile API"],
  ["gateway", "API gateway"],
  ["auth", "Auth"],
  ["catalog", "Catalog"],
  ["checkout", "Checkout"],
  ["search", "Search"],
  ["payments", "Payments provider"],
  ["db", "Primary database"],
  ["cache", "Cache"],
  ["queue", "Job queue"],
  ["cdn", "CDN"],
] as const;

export type ServiceId = (typeof SERVICE_NAMES)[number][0];

export function statusesFor(isIncident: boolean): Record<ServiceId, MonitorStatus> {
  return {
    web: "ok",
    mobile: "ok",
    gateway: "ok",
    auth: "ok",
    catalog: "ok",
    checkout: isIncident ? "critical" : "ok",
    search: isIncident ? "warn" : "ok",
    payments: isIncident ? "critical" : "ok",
    db: "ok",
    cache: "ok",
    queue: isIncident ? "warn" : "ok",
    cdn: "ok",
  };
}

export const MAP_LAYOUT: ReadonlyArray<{ id: ServiceId; column: number }> = [
  { id: "web", column: 0 },
  { id: "mobile", column: 0 },
  { id: "gateway", column: 1 },
  { id: "auth", column: 2 },
  { id: "catalog", column: 2 },
  { id: "checkout", column: 2 },
  { id: "db", column: 3 },
  { id: "payments", column: 3 },
];

export const MAP_LINKS: ReadonlyArray<ServiceLink> = [
  { from: "web", to: "gateway" },
  { from: "mobile", to: "gateway" },
  { from: "gateway", to: "auth" },
  { from: "gateway", to: "catalog" },
  { from: "gateway", to: "checkout" },
  { from: "auth", to: "db" },
  { from: "catalog", to: "db" },
  { from: "checkout", to: "db" },
  { from: "checkout", to: "payments" },
];

const LATENCY_SHAPE = [
  182, 176, 190, 185, 171, 168, 179, 194, 188, 201, 196, 187, 180, 176, 183, 192, 205, 199, 188, 181, 178, 186, 193, 189,
];
const LATENCY_SPIKE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 160, 280, 340, 390, 360, 310, 290, 330, 350, 320];
const LAST_WEEK = [
  170, 172, 181, 179, 168, 165, 171, 183, 180, 188, 185, 181, 175, 172, 176, 181, 190, 187, 182, 176, 174, 179, 184, 180,
];

/** 24 readings five minutes apart, ending at 14:55. `drift` nudges them so the chart keeps moving. */
export function latencyPoints(isIncident: boolean, drift: number): TimeSeriesPoint[] {
  return LATENCY_SHAPE.map((base, index) => {
    const minutes = 13 * 60 + index * 5;
    const wobble = ((index * 7 + drift * 3) % 11) - 5;
    return {
      label: `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`,
      value: base + wobble + (isIncident ? LATENCY_SPIKE[index] : 0),
    };
  });
}

export const LATENCY_LAST_WEEK = LAST_WEEK;

const EARLIER_INCIDENTS: ReadonlyArray<TimelineIncident> = [
  { id: "dns", title: "DNS resolution slow in eu-west", status: "warn", startMinutes: 3 * 60 + 10, endMinutes: 3 * 60 + 52 },
  { id: "deploy", title: "Bad deploy rolled back", status: "critical", startMinutes: 9 * 60 + 25, endMinutes: 9 * 60 + 41 },
];

export function incidentsFor(isIncident: boolean): TimelineIncident[] {
  return isIncident
    ? [...EARLIER_INCIDENTS, { id: "payments", title: "Card payments failing", status: "critical", startMinutes: 14 * 60 + 5 }]
    : [...EARLIER_INCIDENTS];
}

export const QUIET_ALERTS: ReadonlyArray<MonitorAlert> = [
  {
    id: "disk",
    severity: "warn",
    title: "Disk 81% full on db-replica-2",
    source: "Primary database · eu-west-1",
    timeText: "12 min ago",
  },
  {
    id: "cert",
    severity: "info",
    title: "TLS certificate renews in 14 days",
    source: "CDN",
    timeText: "1 h ago",
    isAcknowledged: true,
  },
];

export const INCIDENT_ALERTS: ReadonlyArray<MonitorAlert> = [
  {
    id: "pay-5xx",
    severity: "critical",
    title: "Payments provider returning 503 on 38% of requests",
    source: "Payments provider · upstream",
    timeText: "just now",
  },
  {
    id: "checkout-err",
    severity: "critical",
    title: "Checkout error rate 21%, limit 2%",
    source: "Checkout · eu-west-1",
    timeText: "1 min ago",
  },
  {
    id: "queue-lag",
    severity: "warn",
    title: "Job queue lag 4 min and rising",
    source: "Job queue · workers",
    timeText: "2 min ago",
  },
];
