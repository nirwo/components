// Monitoring charts: <pz-time-series> and <pz-metric-gauge>.
import { gaugeModel, seriesModel } from "../../html/src/monitoring-3.js";
import { setMetricGauge, setTimeSeries } from "../../html/src/monitoring.js";
import { define, el, svg, uid } from "./base.js";
import { MonitorElement, NUMBER_PROPS, PANEL_PROPS, styleOf } from "./monitoring-shared.js";

const SERIES_WIDTH = 300;
const SERIES_HEIGHT = 120;
const SERIES_STOP_OPACITY = 0.3;
const BASELINE_SEPARATOR = ",";

const GAUGE_VIEW_BOX = "0 0 100 82";
const GAUGE_PATH_LENGTH = 100;
const NEEDLE = { x: 50, y: 52, tipY: 21, hubRadius: 3.5 };

function seriesGradient(gradientId) {
  const stop = (offset, opacity) => svg("stop", { offset, style: `stop-color:var(--pz-primary);stop-opacity:${opacity}` });
  return svg("defs", null, svg("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1" }, stop("0", SERIES_STOP_OPACITY), stop("1", "0")));
}

function seriesSvg(model) {
  const gradientId = uid("pz-series-fill");
  const limitY = model.limit?.y;
  return svg(
    "svg",
    { class: "pz-series__svg", viewBox: `0 0 ${SERIES_WIDTH} ${SERIES_HEIGHT}`, preserveAspectRatio: "none", "aria-hidden": "true" },
    seriesGradient(gradientId),
    model.breaches.map(({ x, width }) => svg("rect", { class: "pz-series__breach", x, width, y: "0", height: SERIES_HEIGHT })),
    model.ghost && svg("path", { class: "pz-series__ghost", d: model.ghost }),
    svg("g", { class: "pz-series__ink" }, svg("path", { d: model.area, fill: `url(#${gradientId})` }), svg("path", { class: "pz-series__line", d: model.line })),
    model.limit && svg("line", { class: "pz-series__limit", x1: "0", x2: SERIES_WIDTH, y1: limitY, y2: limitY }),
  );
}

function seriesPlot(model) {
  return el(
    "div",
    { class: "pz-series__plot", tabindex: "0", role: "img", "aria-label": model.plotLabel },
    seriesSvg(model),
    model.limit && el("span", { class: "pz-series__limit-label", style: styleOf({ "inset-block-start": model.limit.top }) }, model.limit.text),
    el("span", {
      class: "pz-series__dot",
      "data-over": model.dot.isOver,
      style: styleOf({ "inset-inline-start": model.dot.start, "inset-block-start": model.dot.top }),
    }),
  );
}

function seriesLegend(legend) {
  return el(
    "ul",
    { class: "pz-series__legend" },
    el("li", { "data-key": "now" }, "Now"),
    legend.ghost && el("li", { "data-key": "ghost" }, legend.ghost),
    legend.hasBreach && el("li", { "data-key": "breach" }, "Over the limit"),
  );
}

/** A line over time with a limit and an earlier period behind it, a one-line story and a readout. */
class TimeSeries extends MonitorElement {
  static props = {
    ...PANEL_PROPS,
    ...NUMBER_PROPS,
    points: "json",
    baseline: "json",
    baselineLabel: "string",
    limit: "number",
    limitLabel: "string",
    unit: "string",
    stepMinutes: "number",
  };
  static required = ["title"];

  get seriesProps() {
    const baseline = this.getProp("baseline");
    return {
      title: this.getProp("title"),
      points: this.listProp("points"),
      baseline: Array.isArray(baseline) ? baseline : undefined,
      baselineLabel: this.getProp("baselineLabel"),
      limit: this.getProp("limit"),
      limitLabel: this.getProp("limitLabel"),
      unit: this.getProp("unit"),
      format: this.formatProp(),
      stepMinutes: this.getProp("stepMinutes"),
    };
  }

  /** The recipe's data-pz-* attributes, from which init() wires the readout (and a copy redraws). */
  get dataAttributes() {
    const props = this.seriesProps;
    return {
      "data-pz-points": JSON.stringify(props.points),
      "data-pz-baseline": props.baseline?.join(BASELINE_SEPARATOR),
      "data-pz-baseline-label": props.baselineLabel,
      "data-pz-limit": props.limit,
      "data-pz-limit-label": props.limitLabel,
      "data-pz-unit": props.unit,
      "data-pz-step-minutes": props.stepMinutes,
      ...this.formatAttributes(),
    };
  }

  render() {
    if (!this.isReady()) return [];
    const model = seriesModel(this.seriesProps);
    // React renders nothing without a finite reading.
    if (!model) return [];
    const heading = this.heading(null, this.getProp("title"));
    return el(
      "figure",
      { role: "group", "aria-labelledby": heading.id, class: "pz-surface pz-series", ...this.dataAttributes },
      el(
        "div",
        { class: "pz-series__head" },
        el("div", null, heading, el("p", { class: "pz-series__story" }, model.story)),
        el(
          "div",
          { class: "pz-series__now" },
          el("span", { class: "pz-series__now-value" }, model.latestValue),
          el("span", { class: "pz-widget__note" }, model.latestAt),
        ),
      ),
      seriesPlot(model),
      el("div", { class: "pz-series__axis", "aria-hidden": "true" }, model.axis.map((label) => el("span", null, label))),
      model.legend && seriesLegend(model.legend),
      el("p", { class: "pz-sr", "aria-live": "polite" }),
    );
  }

  applyInPlace(root) {
    for (const [name, value] of Object.entries(this.dataAttributes)) {
      if (value === undefined || value === null) root.removeAttribute(name);
      else root.setAttribute(name, String(value));
    }
    setTimeSeries(root, this.seriesProps);
  }
}

function gaugeDial(model, label) {
  return el(
    "div",
    {
      class: "pz-gauge__dial",
      role: "meter",
      "aria-label": label,
      "aria-valuemin": model.low,
      "aria-valuemax": model.high,
      "aria-valuenow": model.now,
      "aria-valuetext": model.valueText,
    },
    svg(
      "svg",
      { viewBox: GAUGE_VIEW_BOX, "aria-hidden": "true", focusable: "false" },
      model.bands.map((band) => svg("path", { class: "pz-gauge__band", "data-status": band.status, d: band.d })),
      svg("path", { class: "pz-gauge__track", d: model.track }),
      svg("path", { class: "pz-gauge__fill", d: model.track, pathLength: GAUGE_PATH_LENGTH, style: styleOf({ "stroke-dasharray": model.dash }) }),
      svg(
        "g",
        { class: "pz-gauge__needle" },
        svg("line", { x1: NEEDLE.x, y1: NEEDLE.y, x2: NEEDLE.x, y2: NEEDLE.tipY }),
        svg("circle", { cx: NEEDLE.x, cy: NEEDLE.y, r: NEEDLE.hubRadius }),
      ),
    ),
    el(
      "div",
      { class: "pz-gauge__readout", "aria-hidden": "true" },
      el("span", { class: "pz-gauge__value" }, model.shown),
      model.unit && el("span", { class: "pz-gauge__unit" }, model.unit),
    ),
  );
}

/** A dial for one reading against its warning and danger bands; the needle glides to new values. */
class MetricGauge extends MonitorElement {
  static props = { ...NUMBER_PROPS, label: "string", value: "number", min: "number", max: "number", unit: "string", thresholds: "json", note: "string" };
  static required = ["label"];

  get gaugeProps() {
    return {
      label: this.getProp("label"),
      value: this.getProp("value"),
      min: this.getProp("min"),
      max: this.getProp("max"),
      unit: this.getProp("unit"),
      format: this.formatProp(),
      thresholds: this.getProp("thresholds") ?? undefined,
      note: this.getProp("note"),
    };
  }

  render() {
    if (!this.isReady()) return [];
    const props = this.gaugeProps;
    const model = gaugeModel(props);
    return el(
      "figure",
      { class: "pz-gauge", "data-status": model.status, style: styleOf({ "--pz-gauge-turn": model.turn }) },
      gaugeDial(model, props.label),
      el(
        "figcaption",
        { class: "pz-gauge__caption" },
        el("span", { class: "pz-label" }, props.label),
        el("span", { class: "pz-gauge__state" }, model.state),
        props.note && el("span", { class: "pz-widget__note" }, props.note),
      ),
    );
  }

  applyInPlace(root) {
    setMetricGauge(root, this.gaugeProps);
  }
}

define("pz-time-series", TimeSeries);
define("pz-metric-gauge", MetricGauge);
