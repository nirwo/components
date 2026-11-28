import { each, emit } from "./ready.js";
import { areaChartPaths, createPart, numberFormatOf, setText } from "./widgets-3.js";

const REVENUE_SELECTOR = ".pz-widget[data-pz-ranges]";
const RANGE_RADIO_SELECTOR = '.pz-seg input[type="radio"]';
const REVENUE_EMPTY_TEXT = "No figures for this period yet.";
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const MIN_CHART_POINTS = 2;
const PERCENT = 100;

/**
 * @typedef {object} RevenueRange
 * @property {string} value matches the `value` of its radio in the range switch
 * @property {string} label names the period, e.g. "30 days"
 * @property {number} amount
 * @property {number} previousAmount total for the period before; 0 means nothing to compare with
 * @property {number[]} series readings across the period, oldest first
 */

function isRange(candidate) {
  return (
    typeof candidate?.value === "string" &&
    typeof candidate.label === "string" &&
    Number.isFinite(candidate.amount) &&
    Number.isFinite(candidate.previousAmount) &&
    Array.isArray(candidate.series) &&
    candidate.series.every(Number.isFinite)
  );
}

/**
 * Read on every use so the page can replace `data-pz-ranges` with fresh figures.
 * @returns {RevenueRange[]}
 */
function rangesOf(card) {
  let ranges;
  try {
    ranges = JSON.parse(card.dataset.pzRanges);
  } catch (error) {
    throw new SyntaxError("Prism RevenueCard: data-pz-ranges is not valid JSON", { cause: error });
  }
  if (!Array.isArray(ranges) || ranges.length === 0 || !ranges.every(isRange)) {
    throw new TypeError(
      "Prism RevenueCard: data-pz-ranges must be a non-empty array of { value, label, amount, previousAmount, series }",
    );
  }
  return ranges;
}

/** @param {RevenueRange} range */
function describeChange(range) {
  if (range.previousAmount <= 0) {
    return { direction: "flat", text: `Nothing to compare from the previous ${range.label}` };
  }
  const percent = ((range.amount - range.previousAmount) / range.previousAmount) * PERCENT;
  const size = `${Math.abs(percent).toFixed(1)}%`;
  if (percent > 0) return { direction: "up", text: `Up ${size} on the previous ${range.label}` };
  if (percent < 0) return { direction: "down", text: `Down ${size} on the previous ${range.label}` };
  return { direction: "flat", text: `Level with the previous ${range.label}` };
}

function svgPart(tagName, attributes) {
  const part = document.createElementNS(SVG_NAMESPACE, tagName);
  for (const [name, value] of Object.entries(attributes)) part.setAttribute(name, value);
  return part;
}

function buildChart(summary, series, format) {
  const { line, area, low, high, viewBox } = areaChartPaths(series);
  const svg = svgPart("svg", { viewBox, preserveAspectRatio: "none", "aria-hidden": "true" });
  svg.append(svgPart("path", { class: "pz-revenue__area", d: area }), svgPart("path", { class: "pz-revenue__line", d: line }));
  const image = document.createElement("div");
  image.setAttribute("role", "img");
  image.setAttribute("aria-label", `${summary} Lowest ${format(low)}, highest ${format(high)}.`);
  image.append(svg);
  const scale = createPart("figcaption", "pz-revenue__scale");
  scale.setAttribute("aria-hidden", "true");
  scale.append(createPart("span", "", `Lowest ${format(low)}`), createPart("span", "", `Highest ${format(high)}`));
  const figure = createPart("figure", "pz-revenue__chart");
  figure.append(image, scale);
  return figure;
}

function replaceChart(card, range, format) {
  const title = card.querySelector(".pz-widget__title")?.textContent.trim() ?? "";
  const hasChart = range.series.length >= MIN_CHART_POINTS;
  const next = hasChart
    ? buildChart(`${title} across the last ${range.label}.`, range.series, format)
    : createPart("p", "pz-widget__empty", card.dataset.pzEmptyText ?? REVENUE_EMPTY_TEXT);
  const current = card.querySelector(":scope > .pz-revenue__chart, :scope > .pz-widget__empty");
  if (current) current.replaceWith(next);
  else card.querySelector(":scope > .pz-seg")?.before(next);
}

/** @param {RevenueRange} range */
function renderRange(card, range) {
  const format = numberFormatOf(card);
  const change = describeChange(range);
  const figure = card.querySelector(".pz-widget__figure");
  const trend = card.querySelector(".pz-trend");
  if (figure) setText(figure, format(range.amount));
  if (trend) {
    trend.dataset.direction = change.direction;
    setText(trend, change.text);
  }
  replaceChart(card, range, format);
}

function onRangeChange(card, radio) {
  const range = rangesOf(card).find((candidate) => candidate.value === radio.value);
  if (!range) throw new RangeError(`Prism RevenueCard: no range in data-pz-ranges has the value "${radio.value}"`);
  renderRange(card, range);
  emit(card, "rangechange", { value: range.value, range });
}

/** @param {ParentNode} root */
export function wireRevenueCard(root) {
  each(root, REVENUE_SELECTOR, (card) => {
    try {
      rangesOf(card);
    } catch (error) {
      console.error(error.message, card, error);
      return;
    }
    card.addEventListener("change", (event) => {
      if (event.target.matches(RANGE_RADIO_SELECTOR)) onRangeChange(card, event.target);
    });
  });
}

/**
 * Switches a RevenueCard to one of its ranges, exactly as if the person had picked it: the
 * radio is checked and a `change` event is sent, so the card redraws and `pz:rangechange` fires.
 * Also the way to redraw after replacing `data-pz-ranges` with new figures.
 * @param {HTMLElement} card the `.pz-widget` element of a RevenueCard
 * @param {string} value the `value` of the range to show
 */
export function selectRevenueRange(card, value) {
  const radios = [...card.querySelectorAll(RANGE_RADIO_SELECTOR)];
  const radio = radios.find((candidate) => candidate.value === value);
  if (!radio) throw new RangeError(`Prism RevenueCard: the range switch has no option with the value "${value}"`);
  radio.checked = true;
  radio.dispatchEvent(new Event("change", { bubbles: true }));
}
