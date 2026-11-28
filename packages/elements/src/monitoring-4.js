// Monitoring panels, part two: <pz-incident-timeline> and <pz-alert-feed>.
import { alertsModel, SEVERITY_LABEL, SEVERITY_STATUS, timelineModel } from "../../html/src/monitoring-4.js";
import { setAlertFeed, setIncidentTimeline } from "../../html/src/monitoring.js";
import { define, el } from "./base.js";
import { MonitorElement, PANEL_PROPS, glyph, styleOf } from "./monitoring-shared.js";

const ACKNOWLEDGED_NOTE = " · Acknowledged";
const DEFAULT_EMPTY_TEXT = "No alerts. Everything is quiet.";

function incidentSpan(incident) {
  return el(
    "span",
    {
      class: "pz-incidents__span",
      "data-status": incident.status,
      "data-ongoing": incident.isOngoing,
      style: styleOf({ "inset-inline-start": incident.start, "inline-size": incident.size, "--pz-index": incident.index }),
      "data-pz-id": incident.id,
    },
    el("span", { class: "pz-incidents__pin" }, String(incident.number)),
  );
}

function incidentRow(incident) {
  return el(
    "li",
    { "data-status": incident.status, "data-pz-id": incident.id },
    el("span", { class: "pz-incidents__number", "aria-hidden": "true" }, String(incident.number)),
    el("span", { class: "pz-incidents__title" }, incident.title),
    el("span", { class: "pz-widget__note" }, incident.detail),
  );
}

/** One track across a window of time, healthy unless an incident sits on it, with a numbered list. */
class IncidentTimeline extends MonitorElement {
  static props = { ...PANEL_PROPS, startMinutes: "number", endMinutes: "number", incidents: "json" };
  static required = ["title", "startMinutes", "endMinutes"];

  get timelineProps() {
    return {
      title: this.getProp("title"),
      startMinutes: this.getProp("startMinutes"),
      endMinutes: this.getProp("endMinutes"),
      incidents: this.listProp("incidents"),
    };
  }

  render() {
    if (!this.isReady()) return [];
    const model = timelineModel(this.timelineProps);
    const heading = this.heading(null, this.getProp("title"));
    return this.panel(
      heading,
      { class: "pz-surface pz-widget pz-incidents" },
      el("div", { class: "pz-widget__head" }, heading, glyph({ ...model.glyph, isLabelShown: true })),
      el("div", null, el("p", { class: "pz-widget__figure" }, model.figure), el("p", { class: "pz-widget__note" }, model.note)),
      el("div", { class: "pz-incidents__track", "aria-hidden": "true" }, model.incidents.map(incidentSpan), el("span", { class: "pz-incidents__now" })),
      el("div", { class: "pz-incidents__ticks", "aria-hidden": "true" }, model.ticks.map((tick) => el("span", null, tick))),
      model.incidents.length > 0 && el("ol", { class: "pz-incidents__list" }, model.incidents.map(incidentRow)),
    );
  }

  applyInPlace(root) {
    setIncidentTimeline(root, this.timelineProps);
  }
}

function alertCounts(counts) {
  return el(
    "ul",
    { class: "pz-alerts__counts", "aria-hidden": "true" },
    counts.map(({ severity, count }) =>
      el("li", { "data-severity": severity, "data-zero": count === 0 }, glyph({ status: SEVERITY_STATUS[severity], isPulsing: false }), String(count)),
    ),
  );
}

function alertItem(alert, index, canAcknowledge) {
  const isAcknowledged = Boolean(alert.isAcknowledged);
  return el(
    "li",
    { class: "pz-alerts__item", "data-severity": alert.severity, "data-acknowledged": isAcknowledged, style: styleOf({ "--pz-index": index }), "data-pz-id": alert.id },
    glyph({ status: SEVERITY_STATUS[alert.severity], label: SEVERITY_LABEL[alert.severity], isPulsing: alert.severity === "critical" && !isAcknowledged }),
    el(
      "div",
      { class: "pz-alerts__body" },
      el("p", { class: "pz-alerts__title" }, alert.title),
      el("p", { class: "pz-widget__note" }, `${alert.source} · ${alert.timeText}${isAcknowledged ? ACKNOWLEDGED_NOTE : ""}`),
    ),
    canAcknowledge &&
      !isAcknowledged &&
      el("button", { type: "button", class: "pz-btn", "data-variant": "quiet", "data-size": "sm", "aria-label": `Acknowledge: ${alert.title}` }, "Acknowledge"),
  );
}

/**
 * Alerts as they fire, open ones first and most severe on top. With `is-acknowledgeable`, open
 * alerts get an Acknowledge button; the behaviour marks the alert and `alerts` follows it.
 */
class AlertFeed extends MonitorElement {
  static props = { ...PANEL_PROPS, alerts: "json", isAcknowledgeable: "boolean", emptyText: "string" };
  static required = ["title"];

  render() {
    if (!this.isReady()) return [];
    const alerts = this.listProp("alerts");
    const canAcknowledge = Boolean(this.getProp("isAcknowledgeable"));
    const { sorted, counts, openText } = alertsModel(alerts);
    const heading = this.heading(null, this.getProp("title"));
    return this.panel(
      heading,
      { class: "pz-surface pz-widget pz-alerts", "data-pz-acknowledge": canAcknowledge, "data-pz-empty-text": this.getProp("emptyText") },
      el("div", { class: "pz-widget__head" }, heading, alertCounts(counts)),
      el("p", { class: "pz-sr", "aria-live": "polite", "aria-atomic": "true" }, openText),
      sorted.length === 0 && el("p", { class: "pz-widget__empty" }, this.emptyLabel(DEFAULT_EMPTY_TEXT)),
      el(
        "ul",
        { class: "pz-alerts__list", tabindex: "-1", "aria-label": "Alerts, open first" },
        sorted.map((alert, index) => alertItem(alert, index, canAcknowledge)),
      ),
    );
  }

  /** Keeps `alerts` in step with what the Acknowledge buttons did, so a later render starts from it. */
  rendered() {
    this.root?.addEventListener("pz:acknowledge", (event) => {
      const alerts = this.listProp("alerts").map((alert) => (alert.id === event.detail.id ? { ...alert, isAcknowledged: true } : alert));
      this.quietly(() => this.setProp("alerts", alerts));
    });
  }

  applyInPlace(root) {
    root.toggleAttribute("data-pz-acknowledge", Boolean(this.getProp("isAcknowledgeable")));
    const emptyText = this.getProp("emptyText");
    if (emptyText === undefined || emptyText === null) root.removeAttribute("data-pz-empty-text");
    else root.setAttribute("data-pz-empty-text", emptyText);
    // setAlertFeed takes no title, unlike the other setters.
    root.querySelector(".pz-widget__title").textContent = this.getProp("title");
    setAlertFeed(root, this.listProp("alerts"));
  }
}

define("pz-incident-timeline", IncidentTimeline);
define("pz-alert-feed", AlertFeed);
