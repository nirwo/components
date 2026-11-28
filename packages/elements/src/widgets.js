// Widgets group entry: <pz-uptime-bars>, <pz-live-counter>, <pz-plan-usage>, and the rest via the split files.
import { setMeter } from "../../html/src/core.js";
import { setLiveCounterPaused, setLiveCounterValue } from "../../html/src/widgets.js";
import { define, el, uid } from "./base.js";
import { NUMBER_PROPS, TITLE_PROPS, WIDGET_PROPS, WidgetElement, emptyNote, figureBlock, widgetHead } from "./widgets-parts.js";
import "./widgets-2.js";
import "./widgets-3.js";
import "./widgets-4.js";

const UPTIME_DIGITS = 2;
const UPTIME_EMPTY_TEXT = "No services are being monitored yet.";
const UPTIME_LEGEND = [
  { state: "ok", label: "Fine" },
  { state: "degraded", label: "Degraded" },
  { state: "down", label: "Down" },
];

const PLAN_EMPTY_TEXT = "Nothing on this plan is metered.";
/** Matches the point at which a Meter switches to its "nearly full" reading. */
const NEAR_LIMIT_RATIO = 0.9;

function summariseDays(days) {
  const downCount = days.filter((day) => day === "down").length;
  const degradedCount = days.filter((day) => day === "degraded").length;
  if (downCount + degradedCount === 0) return `No incidents in ${days.length} days`;
  const parts = [downCount ? `${downCount} down` : "", degradedCount ? `${degradedCount} degraded` : ""];
  return `${parts.filter(Boolean).join(", ")} in ${days.length} days`;
}

function uptimeRow(service) {
  return el(
    "li",
    null,
    el(
      "div",
      { class: "pz-uptime__meta" },
      el("span", { class: "pz-uptime__name" }, service.name),
      el("span", { class: "pz-widget__note" }, summariseDays(service.days)),
    ),
    el(
      "div",
      { class: "pz-uptime__bars", "aria-hidden": "true" },
      service.days.map((day) => el("span", { class: "pz-uptime__bar", "data-state": day })),
    ),
  );
}

function uptimeLegend() {
  return el(
    "ul",
    { class: "pz-uptime__legend" },
    UPTIME_LEGEND.map(({ state, label }) =>
      el("li", null, el("span", { class: "pz-uptime__bar", "data-state": state, "aria-hidden": "true" }), label),
    ),
  );
}

/** Status history: overall uptime, then a row of day bars per service with a written summary. */
class UptimeBars extends WidgetElement {
  static props = { ...WIDGET_PROPS, uptimePercent: "number", periodText: "string", services: "json" };

  render() {
    if (!this.hasRequired(["title", "uptimePercent", "periodText"])) return [];
    const services = this.getProp("services") ?? [];
    const heading = this.titleHeading();
    const figure = `${this.getProp("uptimePercent").toFixed(UPTIME_DIGITS)}%`;
    return this.surface(
      heading,
      null,
      heading,
      figureBlock(figure, `uptime ${this.getProp("periodText")}`),
      services.length === 0 && emptyNote(this.emptyLabel(UPTIME_EMPTY_TEXT)),
      el("ul", { class: "pz-uptime__rows" }, services.map(uptimeRow)),
      services.length > 0 && uptimeLegend(),
    );
  }
}

/** A live number with a pause button. Screen readers hear it on a slow clock, and not at all while paused. */
class LiveCounter extends WidgetElement {
  static props = {
    ...TITLE_PROPS,
    ...NUMBER_PROPS,
    value: "number",
    unit: "string",
    isPaused: "boolean",
    announceEveryMs: "number",
  };

  /** The behaviour stops its announcement timer once the counter leaves the page; a fresh render restarts it. */
  reconnected() {
    this.requestRender();
  }

  render() {
    if (!this.hasRequired(["title", "value", "unit"])) return [];
    const isPaused = Boolean(this.getProp("isPaused"));
    const unit = this.getProp("unit");
    const shown = this.formatter()(this.getProp("value"));
    const heading = this.titleHeading();
    const badgeClass = isPaused ? "pz-badge" : "pz-badge pz-live__badge";
    const data = { "data-pz-value": this.getProp("value"), "data-pz-announce-ms": this.getProp("announceEveryMs") };
    return this.surface(
      heading,
      { ...data, ...this.formatAttributes() },
      widgetHead(heading, el("span", { class: badgeClass, "data-tone": isPaused ? "neutral" : "primary" }, isPaused ? "Paused" : "Live")),
      figureBlock(shown, unit),
      el("p", { class: "pz-trend", "data-direction": "flat" }, "No change from a moment ago"),
      el("p", { class: "pz-sr", "aria-live": isPaused ? "off" : "polite", "aria-atomic": "true" }, `${shown} ${unit}`),
      el(
        "button",
        { type: "button", class: "pz-btn pz-widget__action", "data-variant": "quiet", "data-size": "md" },
        isPaused ? "Resume updates" : "Pause updates",
      ),
    );
  }

  /** Keeps is-paused in step with the button, so a later re-render starts from what is on screen. */
  rendered() {
    this.firstElementChild?.addEventListener("pz:pausedchange", (event) => {
      const { isPaused } = event.detail;
      this.quietly(() => {
        this.toggleAttribute("is-paused", isPaused);
        if (this.getProp("isPaused") !== isPaused) this.setProp("isPaused", isPaused);
      });
    });
  }

  update(name) {
    if (super.update(name)) return true;
    const counter = this.firstElementChild;
    if (!counter || !this.hasRequired(["value"])) return false;
    if (name === "value") setLiveCounterValue(counter, this.getProp("value"));
    else if (name === "isPaused") setLiveCounterPaused(counter, Boolean(this.getProp("isPaused")));
    else return false;
    return true;
  }
}

function isNearLimit(line) {
  return line.limit > 0 && line.used / line.limit >= NEAR_LIMIT_RATIO;
}

function summariseLines(lines) {
  const near = lines.filter(isNearLimit).map((line) => line.label);
  if (near.length === 0) return "Everything is well within your plan.";
  if (near.length === 1) return `${near[0]} is close to its limit.`;
  return `${near.length} of ${lines.length} are close to their limits: ${near.join(", ")}.`;
}

/** One plan line as a Meter; setMeter from the core module does the arithmetic. */
function planLine(line, format) {
  const labelId = uid("pz-meter-label");
  const unit = line.unit ? ` ${line.unit}` : "";
  const meter = el(
    "div",
    { class: "pz-meter" },
    el(
      "div",
      { class: "pz-meter__head" },
      el("span", { class: "pz-label", id: labelId }, line.label),
      el("span", { class: "pz-meter__value" }),
    ),
    el(
      "div",
      { class: "pz-meter__bar", role: "meter", "aria-labelledby": labelId, "aria-valuemin": "0" },
      el("div", { class: "pz-meter__fill" }),
    ),
  );
  setMeter(meter, { value: line.used, max: line.limit, valueText: `${format(line.used)} of ${format(line.limit)}${unit}` });
  return el("li", null, meter);
}

/** Usage against plan limits, saying in words which lines are running out, with room for an upgrade action. */
class PlanUsage extends WidgetElement {
  static props = { ...WIDGET_PROPS, ...NUMBER_PROPS, planName: "string", lines: "json" };

  render() {
    if (!this.hasRequired(["title"])) return [];
    const lines = this.getProp("lines") ?? [];
    const planName = this.getProp("planName");
    const format = this.formatter();
    const heading = this.titleHeading();
    const summary = lines.length === 0 ? this.emptyLabel(PLAN_EMPTY_TEXT) : summariseLines(lines);
    return this.surface(
      heading,
      null,
      widgetHead(heading, planName && el("span", { class: "pz-badge", "data-tone": "primary" }, planName)),
      el("p", { class: "pz-widget__note" }, summary),
      el("ul", { class: "pz-plan__lines" }, lines.map((line) => planLine(line, format))),
      this.hasSlotted("action") && el("div", { class: "pz-widget__action" }, this.slotted("action")),
    );
  }
}

define("pz-uptime-bars", UptimeBars);
define("pz-live-counter", LiveCounter);
define("pz-plan-usage", PlanUsage);
