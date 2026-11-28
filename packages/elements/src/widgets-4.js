// <pz-revenue-card> and <pz-heatmap>: the two charts. Geometry comes from the html module's helpers.
import { areaChartPaths, heatmapLayout, selectRevenueRange } from "../../html/src/widgets.js";
import { define, el, svg, uid } from "./base.js";
import { NUMBER_PROPS, WIDGET_PROPS, WidgetElement, emptyNote, figureBlock, initWithCore } from "./widgets-parts.js";

const PERCENT = 100;
const REVENUE_EMPTY_TEXT = "No figures for this period yet.";
const REVENUE_RANGE_LABEL = "Period";
const MIN_CHART_POINTS = 2;
const CHECKED_RADIO_SELECTOR = '.pz-seg input[type="radio"]:checked';

const HEAT_EMPTY_TEXT = "No daily figures yet.";
const HEAT_DEFAULT_LOCALE = "en-US";
const DAYS_IN_WEEK = 7;
const MS_PER_DAY = 86_400_000;
const REFERENCE_SUNDAY = Date.UTC(2023, 0, 1);
const LABELLED_ROW_STEP = 2;
const DEFAULT_WEEK_START = 1;

/** Same wording as the html behaviour uses when a range is picked. */
function describeChange(range) {
  if (range.previousAmount <= 0) return { direction: "flat", text: `Nothing to compare from the previous ${range.label}` };
  const percent = ((range.amount - range.previousAmount) / range.previousAmount) * PERCENT;
  const size = `${Math.abs(percent).toFixed(1)}%`;
  if (percent > 0) return { direction: "up", text: `Up ${size} on the previous ${range.label}` };
  if (percent < 0) return { direction: "down", text: `Down ${size} on the previous ${range.label}` };
  return { direction: "flat", text: `Level with the previous ${range.label}` };
}

function areaChart(summary, series, format) {
  const { line, area, low, high, viewBox } = areaChartPaths(series);
  const plot = svg(
    "svg",
    { viewBox, preserveAspectRatio: "none", "aria-hidden": "true" },
    svg("path", { class: "pz-revenue__area", d: area }),
    svg("path", { class: "pz-revenue__line", d: line }),
  );
  return el(
    "figure",
    { class: "pz-revenue__chart" },
    el("div", { role: "img", "aria-label": `${summary} Lowest ${format(low)}, highest ${format(high)}.` }, plot),
    el(
      "figcaption",
      { class: "pz-revenue__scale", "aria-hidden": "true" },
      el("span", null, `Lowest ${format(low)}`),
      el("span", null, `Highest ${format(high)}`),
    ),
  );
}

function rangeSwitch(label, ranges, selected) {
  const name = uid("pz-revenue-period");
  const option = (range) =>
    el(
      "label",
      { class: "pz-seg__option" },
      el("input", { type: "radio", name, value: range.value, checked: range === selected }),
      range.label,
    );
  return el(
    "fieldset",
    { class: "pz-seg" },
    el("legend", { class: "pz-label" }, label),
    el(
      "div",
      { class: "pz-seg__track", style: `--pz-n:${ranges.length};--pz-i:${ranges.indexOf(selected)}` },
      el("span", { class: "pz-seg__thumb", "aria-hidden": "true" }),
      ranges.map(option),
    ),
  );
}

/** Headline amount with its change on the previous period, an area chart and a range switch. */
class RevenueCard extends WidgetElement {
  static init = initWithCore;
  static props = {
    ...WIDGET_PROPS,
    ...NUMBER_PROPS,
    ranges: "json",
    value: "string",
    defaultValue: "string",
    rangeLabel: "string",
  };

  render() {
    if (!this.hasRequired(["title"])) return [];
    const ranges = this.getProp("ranges") ?? [];
    const wanted = this.getProp("value") ?? this.getProp("defaultValue");
    const range = ranges.find((candidate) => candidate.value === wanted) ?? ranges[0];
    const heading = this.titleHeading();
    const emptyText = this.emptyLabel(REVENUE_EMPTY_TEXT);
    if (!range) return this.surface(heading, null, heading, emptyNote(emptyText));
    const format = this.formatter();
    const change = describeChange(range);
    const data = { "data-pz-ranges": JSON.stringify(ranges), "data-pz-empty-text": this.getProp("emptyText") };
    const summary = `${this.getProp("title")} across the last ${range.label}.`;
    return this.surface(
      heading,
      { ...data, ...this.formatAttributes() },
      heading,
      el(
        "div",
        { "aria-live": "polite" },
        el("p", { class: "pz-widget__figure" }, format(range.amount)),
        el("p", { class: "pz-trend", "data-direction": change.direction }, change.text),
      ),
      range.series.length >= MIN_CHART_POINTS ? areaChart(summary, range.series, format) : emptyNote(emptyText),
      rangeSwitch(this.getProp("rangeLabel") || REVENUE_RANGE_LABEL, ranges, range),
    );
  }

  /** Keeps `value` in step with the switch, so a later re-render shows the range that is on screen. */
  rendered() {
    this.firstElementChild?.addEventListener("pz:rangechange", (event) => {
      const { value } = event.detail;
      this.quietly(() => {
        this.setAttribute("value", value);
        if (this.getProp("value") !== value) this.setProp("value", value);
      });
    });
  }

  update(name) {
    if (super.update(name)) return true;
    const value = this.getProp("value");
    const ranges = this.getProp("ranges") ?? [];
    const checked = this.querySelector(CHECKED_RADIO_SELECTOR);
    if (name !== "value" || !checked || !ranges.some((range) => range.value === value)) return false;
    if (checked.value !== value) selectRevenueRange(this.firstElementChild, value);
    return true;
  }
}

const toUtcDate = (date) => new Date(`${date}T00:00:00Z`);

/** Every second weekday is named, starting from the day the weeks start on. */
function weekdayLabels(locale, weekStartsOn) {
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  return Array.from({ length: DAYS_IN_WEEK }, (_, row) =>
    row % LABELLED_ROW_STEP === 0 ? weekday.format(REFERENCE_SUNDAY + (weekStartsOn + row) * MS_PER_DAY) : "",
  );
}

function heatCell(cell, wording) {
  const title = cell.isBlank ? null : `${wording.day(cell.date)}: ${wording.format(cell.value)} ${wording.unit}`;
  return el("span", { class: "pz-heat__cell", "data-blank": cell.isBlank, title, style: `--pz-mix:${cell.mix}` });
}

function heatGrid(layout, labels, wording) {
  return el(
    "div",
    { "aria-hidden": "true" },
    el(
      "div",
      { class: "pz-heat__grid", style: `--pz-weeks:${layout.weekCount}` },
      labels.map((label) => el("span", { class: "pz-heat__weekday" }, label)),
      layout.cells.map((cell) => heatCell(cell, wording)),
    ),
    el(
      "div",
      { class: "pz-heat__legend" },
      "Less",
      layout.legend.map((mix) => el("span", { class: "pz-heat__cell", style: `--pz-mix:${mix}` })),
      "More",
    ),
  );
}

/** The same figures week by week, for screen readers. */
function heatTable(caption, weeks, wording) {
  const { unit, format, day } = wording;
  const headings = ["Week starting", `Total ${unit}`, "Busiest day"];
  const row = (week) =>
    el(
      "tr",
      null,
      el("th", { scope: "row" }, day(week.start)),
      el("td", null, format(week.total)),
      el("td", null, `${day(week.busiest.date)}, ${format(week.busiest.value)}`),
    );
  const table = el(
    "table",
    null,
    el("caption", null, caption),
    el("thead", null, el("tr", null, headings.map((text) => el("th", { scope: "col" }, text)))),
    el("tbody", null, weeks.map(row)),
  );
  // The wrapper carries the hiding: a table ignores a 1px width and would widen the page.
  return el("div", { class: "pz-sr" }, table);
}

/** Calendar grid of daily values, weeks as columns, with a per-week table for screen readers. */
class Heatmap extends WidgetElement {
  static props = { ...WIDGET_PROPS, ...NUMBER_PROPS, days: "json", unit: "string", steps: "number", weekStartsOn: "number" };

  render() {
    if (!this.hasRequired(["title", "unit"])) return [];
    const days = this.getProp("days") ?? [];
    const heading = this.titleHeading();
    if (days.length === 0) return this.surface(heading, null, heading, emptyNote(this.emptyLabel(HEAT_EMPTY_TEXT)));
    const locale = this.getProp("locale") || HEAT_DEFAULT_LOCALE;
    const weekStartsOn = this.getProp("weekStartsOn") ?? DEFAULT_WEEK_START;
    const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    const wording = { unit: this.getProp("unit"), format: this.formatter(), day: (date) => dayLabel.format(toUtcDate(date)) };
    const layout = heatmapLayout(days, { steps: this.getProp("steps"), weekStartsOn });
    const { busiest } = layout;
    const note = `${wording.unit} in ${days.length} days. Busiest: ${wording.day(busiest.date)} with ${wording.format(busiest.value)}.`;
    return this.surface(
      heading,
      null,
      heading,
      figureBlock(wording.format(layout.total), note),
      heatGrid(layout, weekdayLabels(locale, weekStartsOn), wording),
      heatTable(`${this.getProp("title")}, week by week`, layout.weeks, wording),
    );
  }
}

define("pz-revenue-card", RevenueCard);
define("pz-heatmap", Heatmap);
