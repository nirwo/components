import { setupTimeSeries } from "./monitoring-7.js";
import { setupServiceMap } from "./monitoring-8.js";
import { setupAlertFeed } from "./monitoring-9.js";
import { watchOnScreen } from "./motion-shared.js";
import { each } from "./ready.js";

/*
 * The system-monitoring group: StatusGlyph, StatusHeadline, HealthTile, TimeSeries, MetricGauge,
 * ResourceMeters, ServiceMap, IncidentTimeline and AlertFeed. All of them read fully as written in
 * the recipes; script adds the TimeSeries readout, ServiceMap tracing, the Acknowledge buttons and
 * pausing of pulses nobody can see, and the set* functions update any of them with new data.
 */

export { compareSeverity, isReading, STATUS_LABEL, statusForValue, worstStatus } from "./monitoring-2.js";
export { setStatusGlyph, setStatusHeadline, setHealthTile } from "./monitoring-5.js";
export { setMetricGauge, setResourceMeters } from "./monitoring-6.js";
export { setTimeSeries } from "./monitoring-7.js";
export { setServiceMap, setServiceMapPaused } from "./monitoring-8.js";
export { acknowledgeAlert, setAlertFeed, setIncidentTimeline } from "./monitoring-9.js";

const PAUSED_ATTRIBUTE = "data-paused";

/**
 * Pauses the element's CSS pulses (`data-paused`) while it is off screen or the tab is hidden, as
 * React's StatusHeadline and HealthTile do.
 * @param {HTMLElement} element
 */
function pauseWhileUnseen(element) {
  watchOnScreen(element, (isOnScreen) => element.toggleAttribute(PAUSED_ATTRIBUTE, !isOnScreen));
}

/**
 * Wires every monitoring component under `root`. Safe to call again after adding markup.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, ".pz-headline", pauseWhileUnseen);
  each(root, ".pz-tile", pauseWhileUnseen);
  each(root, ".pz-series", setupTimeSeries);
  each(root, ".pz-map", setupServiceMap);
  each(root, ".pz-alerts", setupAlertFeed);
}
