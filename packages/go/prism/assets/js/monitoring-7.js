/*
 * TimeSeries: the chart is redrawn from data by setTimeSeries, and the readout follows the pointer
 * or the arrow keys. The data comes from the setter or from data-pz-* attributes on the figure.
 */
import { requirePart } from "./core-3.js";
import { seriesModel } from "./monitoring-3.js";
import { svgPart, syncChildren, syncOptional } from "./monitoring-5.js";
import { createPart, numberFormatOf, setText } from "./widgets-3.js";

const SERIES_WIDTH = 300;
const SERIES_HEIGHT = 120;
const VALUE_SEPARATOR = ",";
const KEY_MOVES = { ArrowLeft: -1, ArrowRight: 1 };

/**
 * @typedef {object} SeriesState
 * @property {object} props the last TimeSeries props
 * @property {ReturnType<typeof seriesModel>} model
 * @property {number | null} focusIndex the point being read, or null
 * @property {boolean} isKeyboard true while the arrow keys are reading the chart
 */

/** @type {WeakMap<Element, SeriesState>} */
const states = new WeakMap();

function optionalNumber(text) {
  return text === undefined || text.trim() === "" ? undefined : Number(text);
}

/**
 * The props written on the figure: data-pz-points (JSON, [{ "label", "value" }]), data-pz-baseline
 * (numbers, comma separated), data-pz-baseline-label, data-pz-limit, data-pz-limit-label,
 * data-pz-unit, data-pz-step-minutes and the number format (data-pz-locale, data-pz-number-format).
 * @param {HTMLElement} figure
 */
function propsFromMarkup(figure) {
  const { pzPoints, pzBaseline, pzBaselineLabel, pzLimit, pzLimitLabel, pzUnit, pzStepMinutes } = figure.dataset;
  let points;
  try {
    points = JSON.parse(pzPoints ?? "");
  } catch (error) {
    throw new SyntaxError('Prism TimeSeries: data-pz-points must be JSON, e.g. [{"label":"14:05","value":182}]', { cause: error });
  }
  return {
    title: (requirePart(figure, ".pz-widget__title").textContent ?? "").trim(),
    points: Array.isArray(points) ? points : [],
    baseline: pzBaseline ? pzBaseline.split(VALUE_SEPARATOR).map(Number) : undefined,
    baselineLabel: pzBaselineLabel,
    limit: optionalNumber(pzLimit),
    limitLabel: pzLimitLabel,
    unit: pzUnit,
    stepMinutes: optionalNumber(pzStepMinutes),
    format: numberFormatOf(figure),
  };
}

function drawLimit(svg, ink, model) {
  syncOptional({ host: svg, selector: ".pz-series__limit", place: (line) => ink.after(line) }, Boolean(model.limit), {
    create: () => svgPart("line", { class: "pz-series__limit", x1: 0, x2: SERIES_WIDTH }),
    update: (line) => {
      line.setAttribute("y1", String(model.limit.y));
      line.setAttribute("y2", String(model.limit.y));
    },
  });
  const plot = svg.parentElement;
  syncOptional({ host: plot, selector: ".pz-series__limit-label", place: (label) => svg.after(label) }, Boolean(model.limit), {
    create: () => createPart("span", "pz-series__limit-label"),
    update: (label) => {
      label.style.insetBlockStart = model.limit.top;
      setText(label, model.limit.text);
    },
  });
}

function drawLines(svg, model) {
  const ink = requirePart(svg, ".pz-series__ink");
  requirePart(ink, "path:not(.pz-series__line)").setAttribute("d", model.area);
  requirePart(ink, ".pz-series__line").setAttribute("d", model.line);
  const ghost = syncOptional({ host: svg, selector: ".pz-series__ghost", place: (path) => ink.before(path) }, Boolean(model.ghost), {
    create: () => svgPart("path", { class: "pz-series__ghost" }),
    update: (path) => path.setAttribute("d", model.ghost),
  });
  syncChildren(svg, model.breaches, {
    selector: ".pz-series__breach",
    before: ghost ?? ink,
    create: () => svgPart("rect", { class: "pz-series__breach", y: 0, height: SERIES_HEIGHT }),
    update: (rect, { x, width }) => {
      rect.setAttribute("x", String(x));
      rect.setAttribute("width", String(width));
    },
  });
  drawLimit(svg, ink, model);
}

function drawLegend(figure, model) {
  const axis = requirePart(figure, ".pz-series__axis");
  syncChildren(axis, model.axis, { selector: "span", create: () => document.createElement("span"), update: setText });
  const legend = syncOptional({ host: figure, selector: ".pz-series__legend", place: (list) => axis.after(list) }, Boolean(model.legend), {
    create: () => createPart("ul", "pz-series__legend"),
  });
  if (!legend) return;
  const entries = [["now", "Now"], ["ghost", model.legend.ghost], ["breach", model.legend.hasBreach ? "Over the limit" : null]];
  syncChildren(legend, entries.filter(([, text]) => text), {
    selector: "li",
    create: () => document.createElement("li"),
    update: (item, [key, text]) => {
      item.setAttribute("data-key", key);
      setText(item, text);
    },
  });
}

/** Writes the cursor, the readout bubble and the spoken reading for the point being read. */
function drawReadout(figure, state) {
  const plot = requirePart(figure, ".pz-series__plot");
  const svg = requirePart(plot, ".pz-series__svg");
  const tip = state.model && state.focusIndex !== null ? state.model.tipAt(state.focusIndex) : null;
  syncOptional({ host: svg, selector: ".pz-series__cursor", place: (line) => svg.append(line) }, Boolean(tip), {
    create: () => svgPart("line", { class: "pz-series__cursor", y1: 0, y2: SERIES_HEIGHT }),
    update: (line) => {
      line.setAttribute("x1", String(tip.x));
      line.setAttribute("x2", String(tip.x));
    },
  });
  syncOptional({ host: plot, selector: ".pz-series__tip", place: (bubble) => plot.append(bubble) }, Boolean(tip), {
    create: () => createPart("span", "pz-series__tip"),
    update: (bubble) => {
      bubble.setAttribute("data-side", tip.side);
      bubble.style.insetInlineStart = tip.start;
      bubble.replaceChildren(createPart("strong", "", tip.value), tip.at);
      if (tip.baseline) bubble.append(createPart("span", "", tip.baseline));
    },
  });
  setText(requirePart(figure, ":scope > .pz-sr[aria-live]"), state.isKeyboard && tip ? tip.spoken : "");
}

function drawSeries(figure, state) {
  const { model } = state;
  if (!model) {
    figure.style.setProperty("display", "none");
    return;
  }
  figure.style.removeProperty("display");
  setText(requirePart(figure, ".pz-series__story"), model.story);
  setText(requirePart(figure, ".pz-series__now-value"), model.latestValue);
  setText(requirePart(figure, ".pz-series__now > .pz-widget__note"), model.latestAt);
  const plot = requirePart(figure, ".pz-series__plot");
  plot.setAttribute("aria-label", model.plotLabel);
  drawLines(requirePart(plot, ".pz-series__svg"), model);
  const dot = requirePart(plot, ".pz-series__dot");
  dot.toggleAttribute("data-over", model.dot.isOver);
  dot.style.insetInlineStart = model.dot.start;
  dot.style.insetBlockStart = model.dot.top;
  drawLegend(figure, model);
  drawReadout(figure, state);
}

/**
 * Redraws a TimeSeries from new data, like new React props: line, area, earlier period, limit and
 * the stretches over it, the one-line story, the latest reading, the axis and the legend. A point
 * being read stays under the cursor. With no finite reading the figure is hidden, as React renders
 * nothing. `title` defaults to the heading's text.
 * @param {HTMLElement} figure the `.pz-series` element
 * @param {{ title?: string, points: ReadonlyArray<{ label: string, value: number }>, baseline?: ReadonlyArray<number>, baselineLabel?: string, limit?: number, limitLabel?: string, unit?: string, format?: (value: number) => string, stepMinutes?: number }} props
 */
export function setTimeSeries(figure, props) {
  const heading = requirePart(figure, ".pz-widget__title");
  const title = props.title ?? (heading.textContent ?? "").trim();
  setText(heading, title);
  const state = states.get(figure) ?? { focusIndex: null, isKeyboard: false };
  Object.assign(state, { props: { ...props, title }, model: seriesModel({ ...props, title }) });
  states.set(figure, state);
  drawSeries(figure, state);
}

function readAt(figure, state, { focusIndex, isKeyboard }) {
  if (state.focusIndex === focusIndex && state.isKeyboard === isKeyboard) return;
  Object.assign(state, { focusIndex, isKeyboard });
  drawReadout(figure, state);
}

function onKey(figure, state, event) {
  const count = state.model?.count ?? 0;
  const clamp = (index) => Math.min(count - 1, Math.max(0, index));
  let next;
  if (event.key === "Home") next = 0;
  else if (event.key === "End") next = count - 1;
  else if (event.key in KEY_MOVES) next = clamp((state.focusIndex ?? count - 1) + KEY_MOVES[event.key]);
  else return;
  event.preventDefault();
  if (count > 0) readAt(figure, state, { focusIndex: next, isKeyboard: true });
}

/**
 * Wires the readout of a `.pz-series` figure, and draws it from its data-pz-* attributes when it
 * has them and setTimeSeries has not been called yet.
 * @param {HTMLElement} figure
 */
export function setupTimeSeries(figure) {
  if (!states.has(figure) && figure.dataset.pzPoints !== undefined) setTimeSeries(figure, propsFromMarkup(figure));
  if (!states.has(figure)) states.set(figure, { props: null, model: null, focusIndex: null, isKeyboard: false });
  const plot = requirePart(figure, ".pz-series__plot");
  const state = () => /** @type {SeriesState} */ (states.get(figure));
  plot.addEventListener("pointermove", (event) => {
    const count = state().model?.count ?? 0;
    if (count === 0) return;
    const box = plot.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / (box.width || 1);
    readAt(figure, state(), { focusIndex: Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1)))), isKeyboard: false });
  });
  const stopReading = () => readAt(figure, state(), { focusIndex: null, isKeyboard: state().isKeyboard });
  plot.addEventListener("pointerleave", stopReading);
  plot.addEventListener("blur", stopReading);
  plot.addEventListener("keydown", (event) => onKey(figure, state(), event));
}
