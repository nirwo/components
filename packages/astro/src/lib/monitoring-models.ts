// Typed doors to the pure monitoring models in packages/html/src/monitoring-3.js and -4.js. The
// maths and the words stay there; these lines only give TypeScript the shapes that the models'
// JSDoc leaves loose (arrays built inside the models infer as `any[]`, records as `string`).
import { mapModel as untypedMapModel, seriesModel as untypedSeriesModel } from "../../../html/src/monitoring-3.js";
import {
  alertsModel as untypedAlertsModel,
  SEVERITY_LABEL as UNTYPED_SEVERITY_LABEL,
  SEVERITY_STATUS as UNTYPED_SEVERITY_STATUS,
  timelineModel as untypedTimelineModel,
} from "../../../html/src/monitoring-4.js";
import type { MonitorStatus } from "./monitoring-types";

type AlertSeverity = "critical" | "warn" | "info";
type SeriesProps = Parameters<typeof untypedSeriesModel>[0];
type SeriesModel = NonNullable<ReturnType<typeof untypedSeriesModel>>;

export interface SeriesBreach {
  x: number;
  width: number;
}

export interface MapLink {
  from: string;
  to: string;
  index: number;
  d: string;
  status: MonitorStatus;
}

export interface TimelineSpan {
  id: string;
  title: string;
  status: "warn" | "critical";
  isOngoing: boolean;
  number: number;
  index: number;
  start: string;
  size: string;
  detail: string;
}

export interface TimelineModel {
  glyph: { status: MonitorStatus; label: string };
  figure: string;
  note: string;
  ticks: string[];
  incidents: TimelineSpan[];
}

export interface AlertsModel<Alert> {
  sorted: Alert[];
  counts: Array<{ severity: AlertSeverity; count: number }>;
  openText: string;
}

/** What a StatusGlyph shows for each alert severity: `info` uses the "unknown" shape. */
export const SEVERITY_STATUS: Record<AlertSeverity, MonitorStatus> = UNTYPED_SEVERITY_STATUS as Record<AlertSeverity, MonitorStatus>;
export const SEVERITY_LABEL: Record<AlertSeverity, string> = UNTYPED_SEVERITY_LABEL;

/** seriesModel from monitoring-3.js, with its stretches over the limit typed. Null with no finite reading. */
export function seriesModel(props: SeriesProps): (Omit<SeriesModel, "breaches"> & { breaches: SeriesBreach[] }) | null {
  return untypedSeriesModel(props);
}

/** mapModel from monitoring-3.js, with its lines typed. */
export function mapModel(props: Parameters<typeof untypedMapModel>[0]): Omit<ReturnType<typeof untypedMapModel>, "links"> & { links: MapLink[] } {
  return untypedMapModel(props);
}

/** timelineModel from monitoring-4.js. */
export function timelineModel(props: Parameters<typeof untypedTimelineModel>[0]): TimelineModel {
  return untypedTimelineModel(props);
}

/** alertsModel from monitoring-4.js; `sorted` keeps the caller's alert type. */
export function alertsModel<Alert extends { id: string; severity: AlertSeverity; isAcknowledged?: boolean }>(
  alerts: ReadonlyArray<Alert>,
): AlertsModel<Alert> {
  return untypedAlertsModel(alerts) as AlertsModel<Alert>;
}
