// Display elements without behaviour of their own: the two charts, StatCard and MediaCard.
import { renderBarChart, renderDonutChart } from "../../html/src/display.js";

import { PrismElement, define, el, svg } from "./base.js";
import { asList, hasRequired } from "./display-shared.js";

const DEFAULT_DIRECTION_LABELS = { up: "Up", down: "Down", flat: "No change" };
const ARROW_PATHS = { up: "M8 2.5 14 11H2Z", down: "M8 13.5 2 5h12Z", flat: "M2 6.5h12v3H2Z" };
const FLAT = "flat";
const HEADING_LEVELS = [2, 3, 4];
const DEFAULT_HEADING_LEVEL = 3;

/** The `format` property is a function, so it can only be set from script; anything else is ignored. */
function formatOf(element) {
  return typeof element.format === "function" ? element.format : String;
}

function toBarItem(item) {
  return { label: String(item.label), value: Number(item.value), isCurrent: item.isCurrent === true };
}

function toSegment(segment) {
  return { label: String(segment.label), value: Number(segment.value) };
}

/**
 * <pz-bar-chart>: vertical bars for a small series, with a table for screen readers. Drawn by
 * renderBarChart from @prism/html, which escapes every piece of text it writes.
 */
class BarChart extends PrismElement {
  static props = {
    label: "string",
    data: "json",
    format: "json",
    categoryHeader: "string",
    valueHeader: "string",
    currentLabel: "string",
    emptyMessage: "string",
  };

  render() {
    if (!hasRequired(this, ["label"])) return [];
    const figure = el("figure", { class: "pz-bars" });
    renderBarChart(figure, {
      label: this.label,
      data: asList(this.data).map(toBarItem),
      format: formatOf(this),
      categoryHeader: this.categoryHeader,
      valueHeader: this.valueHeader,
      currentLabel: this.currentLabel,
      emptyMessage: this.emptyMessage,
    });
    return figure;
  }
}

/**
 * <pz-donut-chart>: parts of a whole as a ring, with the total in the centre and a legend.
 * Drawn by renderDonutChart from @prism/html, which escapes every piece of text it writes.
 */
class DonutChart extends PrismElement {
  static props = {
    label: "string",
    segments: "json",
    totalLabel: "string",
    format: "json",
    otherLabel: "string",
    emptyMessage: "string",
  };

  render() {
    if (!hasRequired(this, ["label"])) return [];
    const figure = el("figure", { class: "pz-donut" });
    renderDonutChart(figure, {
      label: this.label,
      segments: asList(this.segments).map(toSegment),
      totalLabel: this.totalLabel,
      format: formatOf(this),
      otherLabel: this.otherLabel,
      emptyMessage: this.emptyMessage,
    });
    return figure;
  }
}

function changeLine(change, labels) {
  const direction = Object.hasOwn(ARROW_PATHS, change.direction) ? change.direction : FLAT;
  const words = direction === FLAT ? labels[direction] : `${labels[direction]} ${change.amount}`;
  const arrow = svg(
    "svg",
    { class: "pz-stat__arrow", viewBox: "0 0 16 16", "aria-hidden": "true" },
    svg("path", { d: ARROW_PATHS[direction] }),
  );
  return el(
    "p",
    { class: "pz-stat__change" },
    el("span", { class: "pz-stat__direction" }, arrow, words),
    change.comparison ? el("span", null, change.comparison) : null,
  );
}

/**
 * <pz-stat-card>: one headline number with how it moved against the previous period. Children
 * become the small chart under it; a slot="value" child replaces the `value` attribute.
 */
class StatCard extends PrismElement {
  static props = { label: "string", value: "string", change: "json", directionLabels: "json" };

  render() {
    const hasValueSlot = this.hasSlotted("value");
    if (!hasRequired(this, hasValueSlot ? ["label"] : ["label", "value"])) return [];
    const labels = { ...DEFAULT_DIRECTION_LABELS, ...this.directionLabels };
    return el(
      "div",
      { class: "pz-surface pz-stat", "data-tone": "raised" },
      el("p", { class: "pz-stat__label" }, this.label),
      el("p", { class: "pz-stat__value" }, hasValueSlot ? this.slotted("value") : this.value),
      this.change ? changeLine(this.change, labels) : null,
      this.hasSlotted() ? el("div", { class: "pz-stat__chart" }, this.slotted()) : null,
    );
  }
}

/**
 * <pz-media-card>: a card for a piece of content. The title link covers the whole card; one
 * separate control can sit on top through slot="action". Artwork goes in slot="media".
 */
class MediaCard extends PrismElement {
  static props = { title: "string", href: "string", description: "string", meta: "string", headingLevel: "number" };

  render() {
    if (!hasRequired(this, ["title", "href"])) return [];
    const level = HEADING_LEVELS.includes(this.headingLevel) ? this.headingLevel : DEFAULT_HEADING_LEVEL;
    const link = el("a", { class: "pz-media__link", href: this.href, dir: "auto" }, this.title);
    return el(
      "article",
      { class: "pz-media" },
      this.hasSlotted("media") ? el("div", { class: "pz-media__slot" }, this.slotted("media")) : null,
      el(
        "div",
        { class: "pz-media__body" },
        el(`h${level}`, { class: "pz-media__title" }, link),
        this.description ? el("p", { class: "pz-media__description", dir: "auto" }, this.description) : null,
        this.#foot(),
      ),
    );
  }

  #foot() {
    const meta = this.hasSlotted("meta") ? this.slotted("meta") : this.meta;
    const hasAction = this.hasSlotted("action");
    if (!meta && !hasAction) return null;
    return el(
      "div",
      { class: "pz-media__foot" },
      meta ? el("p", { class: "pz-media__meta" }, meta) : null,
      hasAction ? el("div", { class: "pz-media__action" }, this.slotted("action")) : null,
    );
  }
}

define("pz-bar-chart", BarChart);
define("pz-donut-chart", DonutChart);
define("pz-stat-card", StatCard);
define("pz-media-card", MediaCard);
