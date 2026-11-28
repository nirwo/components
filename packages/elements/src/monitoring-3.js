// Monitoring panels, part one: <pz-resource-meters> and <pz-service-map>.
import { metersModel } from "../../html/src/monitoring-2.js";
import { mapModel } from "../../html/src/monitoring-3.js";
import { setResourceMeters, setServiceMap, setServiceMapPaused } from "../../html/src/monitoring.js";
import { define, el, svg } from "./base.js";
import { MonitorElement, NUMBER_PROPS, PANEL_PROPS, glyph, styleOf } from "./monitoring-shared.js";

const METER_MAX = 100;
const MAP_VIEW_BOX = "0 0 100 100";

function meterLine(line, index) {
  return el(
    "li",
    { "data-status": line.status, style: styleOf({ "--pz-index": index }), "data-pz-id": line.id },
    el(
      "div",
      { class: "pz-meters__meta" },
      el("span", { class: "pz-meters__label" }, glyph({ status: line.status, isPulsing: false }), line.label),
      el("span", { class: "pz-meters__value" }, line.percentText, el("span", { class: "pz-widget__note" }, line.amounts)),
    ),
    el(
      "div",
      {
        class: "pz-meters__track",
        role: "meter",
        "aria-label": line.label,
        "aria-valuemin": "0",
        "aria-valuemax": METER_MAX,
        "aria-valuenow": line.rounded,
        "aria-valuetext": line.valueText,
      },
      el("span", { class: "pz-meters__fill", style: styleOf({ "--pz-fill": line.fill }) }),
    ),
  );
}

/** How full each resource is, against the warning and danger marks, naming what runs high. */
class ResourceMeters extends MonitorElement {
  static props = { ...PANEL_PROPS, ...NUMBER_PROPS, lines: "json", thresholds: "json", isSortedByUse: "boolean" };
  static required = ["title"];

  get metersProps() {
    return {
      title: this.getProp("title"),
      lines: this.listProp("lines"),
      thresholds: this.getProp("thresholds") ?? undefined,
      format: this.formatProp(),
      isSortedByUse: Boolean(this.getProp("isSortedByUse")),
    };
  }

  render() {
    if (!this.isReady()) return [];
    const model = metersModel(this.metersProps);
    const heading = this.heading(null, this.getProp("title"));
    return this.panel(
      heading,
      { class: "pz-surface pz-widget pz-meters", style: styleOf({ "--pz-meter-warn": model.warn, "--pz-meter-critical": model.critical }) },
      heading,
      el("p", { class: "pz-widget__note" }, model.note),
      el("ul", { class: "pz-meters__list" }, model.lines.map(meterLine)),
    );
  }

  applyInPlace(root) {
    setResourceMeters(root, this.metersProps);
  }
}

function mapLink(link) {
  const path = (className) => svg("path", { d: link.d, class: className });
  return svg(
    "g",
    { class: "pz-map__link", "data-status": link.status, style: styleOf({ "--pz-index": link.index }), "data-pz-from": link.from, "data-pz-to": link.to },
    path("pz-map__wire"),
    path("pz-map__flow"),
  );
}

function mapNode(node) {
  return el(
    "li",
    {
      class: "pz-map__node",
      "data-status": node.status,
      tabindex: "0",
      style: styleOf({ "inset-inline-start": node.start, "inset-block-start": node.top, "--pz-index": node.index }),
      "data-pz-id": node.id,
    },
    glyph({ status: node.status }),
    el("span", { class: "pz-map__label" }, node.label),
    node.metric && el("span", { class: "pz-map__metric" }, node.metric),
    node.calls && el("span", { class: "pz-sr" }, node.calls),
  );
}

/** Services as nodes and calls as lines with traffic on them; the summary names the root cause. */
class ServiceMap extends MonitorElement {
  static props = { ...PANEL_PROPS, nodes: "json", links: "json", isPaused: "boolean" };
  static required = ["title"];

  get mapProps() {
    return { title: this.getProp("title"), nodes: this.listProp("nodes"), links: this.listProp("links") };
  }

  render() {
    if (!this.isReady()) return [];
    const model = mapModel(this.mapProps);
    const isPaused = Boolean(this.getProp("isPaused"));
    const heading = this.heading(null, this.getProp("title"));
    return this.panel(
      heading,
      { class: "pz-surface pz-widget pz-map", "data-pz-paused": isPaused, "data-paused": isPaused },
      el("div", { class: "pz-widget__head" }, heading, glyph({ status: model.overall, isLabelShown: true })),
      el("p", { class: "pz-map__story" }, model.story),
      el(
        "div",
        { class: "pz-map__canvas", style: styleOf({ "--pz-map-height": model.height, "--pz-map-columns": model.columns }) },
        svg("svg", { class: "pz-map__links", viewBox: MAP_VIEW_BOX, preserveAspectRatio: "none", "aria-hidden": "true" }, model.links.map(mapLink)),
        el("ul", { class: "pz-map__nodes" }, model.nodes.map(mapNode)),
      ),
    );
  }

  applyInPlace(root) {
    setServiceMapPaused(root, Boolean(this.getProp("isPaused")));
    setServiceMap(root, this.mapProps);
  }
}

define("pz-resource-meters", ResourceMeters);
define("pz-service-map", ServiceMap);
