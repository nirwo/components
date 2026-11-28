// Monitoring group entry: <pz-status-glyph>, <pz-status-headline> and <pz-health-tile> here,
// the charts in monitoring-2.js, the panels in monitoring-3.js and monitoring-4.js.
import { headlineModel, tileModel } from "../../html/src/monitoring-2.js";
import { setHealthTile, setStatusGlyph, setStatusHeadline } from "../../html/src/monitoring.js";
import { define, el, svg, uid } from "./base.js";
import { MonitorElement, NUMBER_PROPS, glyph, styleOf } from "./monitoring-shared.js";
import "./monitoring-2.js";
import "./monitoring-3.js";
import "./monitoring-4.js";

const HEADLINE_HEADING_LEVEL = 2;
const TILE_STOP_OPACITY = 0.32;

/** A health state as a shape, a colour and words, so it never reads by colour alone. */
class StatusGlyph extends MonitorElement {
  // isPulsing defaults to true, which a boolean attribute cannot say: is-pulsing="false" turns it off.
  static props = { status: "string", label: "string", isLabelShown: "boolean", isPulsing: "string" };
  static required = ["status"];

  get glyphProps() {
    const isPulsing = this.getProp("isPulsing");
    return {
      status: this.getProp("status"),
      label: this.getProp("label"),
      isLabelShown: Boolean(this.getProp("isLabelShown")),
      isPulsing: isPulsing !== false && isPulsing !== "false",
    };
  }

  render() {
    return this.isReady() ? glyph(this.glyphProps) : [];
  }

  applyInPlace(root) {
    setStatusGlyph(root, this.glyphProps);
  }
}

/** One line that tells the whole story, the services that need attention, and a dot per service. */
class StatusHeadline extends MonitorElement {
  static props = { services: "json", headline: "string", updatedText: "string", headingLevel: "number" };

  get headlineProps() {
    return { services: this.listProp("services"), headline: this.getProp("headline"), updatedText: this.getProp("updatedText") };
  }

  render() {
    const model = headlineModel(this.headlineProps);
    const heading = this.heading({ class: "pz-headline__title", "aria-live": "polite" }, model.title, HEADLINE_HEADING_LEVEL);
    return this.panel(
      heading,
      { class: "pz-headline", "data-status": model.overall },
      el("span", { class: "pz-headline__sweep", "aria-hidden": "true" }),
      el(
        "div",
        { class: "pz-headline__main" },
        glyph({ status: model.overall, label: model.glyphLabel }),
        el("div", null, heading, model.updatedText && el("p", { class: "pz-widget__note" }, model.updatedText)),
      ),
      model.affected.length > 0 &&
        el(
          "ul",
          { class: "pz-headline__affected", "aria-label": "Affected services" },
          model.affected.map((service) =>
            el("li", { "data-pz-id": service.id }, glyph({ status: service.status, isPulsing: false }), el("span", null, service.name)),
          ),
        ),
      model.dots.length > 0 &&
        el(
          "ol",
          { class: "pz-headline__dots", "aria-hidden": "true" },
          model.dots.map((dot, index) =>
            el("li", { "data-status": dot.status, title: dot.title, style: styleOf({ "--pz-index": index }), "data-pz-id": dot.id }),
          ),
        ),
    );
  }

  applyInPlace(root) {
    setStatusHeadline(root, this.headlineProps);
  }
}

function tileTrace(trace) {
  const gradientId = uid("pz-tile-fill");
  const stop = (offset, opacity) => svg("stop", { offset, class: "pz-tile__stop", style: `stop-opacity:${opacity}` });
  return el(
    "div",
    { class: "pz-tile__trace", "aria-hidden": "true" },
    svg(
      "svg",
      { viewBox: trace.viewBox, preserveAspectRatio: "none" },
      svg("defs", null, svg("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", TILE_STOP_OPACITY), stop("1", "0"))),
      svg("path", { class: "pz-tile__area", d: trace.area, fill: `url(#${gradientId})` }),
      svg("path", { class: "pz-tile__line", d: trace.line }),
    ),
    el("span", { class: "pz-tile__dot", style: styleOf({ "inset-inline-start": trace.dotStart, "inset-block-start": trace.dotTop }) }),
  );
}

/** One service at a glance: its state, one figure and the trend of recent readings. */
class HealthTile extends MonitorElement {
  static props = {
    ...NUMBER_PROPS,
    name: "string",
    value: "number",
    unit: "string",
    history: "json",
    thresholds: "json",
    status: "string",
    note: "string",
    headingLevel: "number",
  };
  static required = ["name"];

  get tileProps() {
    return {
      name: this.getProp("name"),
      value: this.getProp("value") ?? null,
      unit: this.getProp("unit"),
      format: this.formatProp(),
      history: this.listProp("history"),
      thresholds: this.getProp("thresholds") ?? undefined,
      status: this.getProp("status") || undefined,
      note: this.getProp("note"),
    };
  }

  render() {
    if (!this.isReady()) return [];
    const props = this.tileProps;
    const model = tileModel(props);
    const heading = this.heading(null, props.name);
    return this.panel(
      heading,
      { class: "pz-surface pz-tile", "data-status": model.status },
      el("div", { class: "pz-tile__head" }, heading, glyph({ status: model.status, isLabelShown: true })),
      el("p", { class: "pz-tile__figure" }, model.figure, model.unitText && el("span", { class: "pz-tile__unit" }, model.unitText)),
      model.note && el("p", { class: "pz-widget__note" }, model.note),
      model.trace && tileTrace(model.trace),
    );
  }

  applyInPlace(root) {
    setHealthTile(root, this.tileProps);
  }
}

define("pz-status-glyph", StatusGlyph);
define("pz-status-headline", StatusHeadline);
define("pz-health-tile", HealthTile);
