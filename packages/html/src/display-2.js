const MAX_SEGMENTS = 5;
const VIEW_SIZE = 100;
const RADIUS = 40;
const PATH_LENGTH = 100;
const GAP = 1.5;
const MIN_ARC = 0.5;
const PERCENT = 100;

const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/**
 * @typedef {{ label: string, value: number, isCurrent?: boolean }} BarChartItem
 * @typedef {{
 *   label: string,
 *   data: ReadonlyArray<BarChartItem>,
 *   format?: (value: number) => string,
 *   categoryHeader?: string,
 *   valueHeader?: string,
 *   currentLabel?: string,
 *   emptyMessage?: string,
 * }} BarChartOptions
 * @typedef {{ label: string, value: number }} DonutSegment
 * @typedef {{
 *   label: string,
 *   segments: ReadonlyArray<DonutSegment>,
 *   totalLabel?: string,
 *   format?: (value: number) => string,
 *   otherLabel?: string,
 *   emptyMessage?: string,
 * }} DonutChartOptions
 * @typedef {DonutSegment & { index: number, length: number, offset: number, percent: number }} DonutArc
 */

/** @param {unknown} text */
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

/**
 * Bar heights for a BarChart: each value as a share of the largest, from 0 to 1.
 * Put the result in `--pz-v` on the matching `.pz-bars__bar`.
 * @param {ReadonlyArray<number>} values
 * @returns {number[]}
 */
export function computeBarHeights(values) {
  const peak = Math.max(0, ...values) || 1;
  return values.map((value) => Math.max(0, value) / peak);
}

/**
 * @param {ReadonlyArray<DonutSegment>} segments
 * @param {string} otherLabel
 * @returns {DonutSegment[]}
 */
function foldSegments(segments, otherLabel) {
  const positive = segments.filter((segment) => segment.value > 0);
  if (positive.length <= MAX_SEGMENTS) return positive;
  const kept = positive.slice(0, MAX_SEGMENTS - 1);
  const rest = positive.slice(MAX_SEGMENTS - 1).reduce((sum, segment) => sum + segment.value, 0);
  return [...kept, { label: otherLabel, value: rest }];
}

/**
 * Ring geometry for a DonutChart. Segments that are zero or less are dropped and any beyond the
 * fifth are added together. For each arc: `stroke-dasharray="length (100 - length)"`,
 * `stroke-dashoffset="offset"`, `--pz-i: index`, and `percent` for the legend.
 * @param {ReadonlyArray<DonutSegment>} segments
 * @param {string} [otherLabel]
 * @returns {{ total: number, arcs: DonutArc[] }}
 */
export function computeDonutArcs(segments, otherLabel = "Other") {
  const folded = foldSegments(segments, otherLabel);
  const total = folded.reduce((sum, segment) => sum + segment.value, 0);
  const gap = folded.length > 1 ? GAP : 0;
  let start = 0;
  const arcs = folded.map((segment, index) => {
    const share = (segment.value / total) * PATH_LENGTH;
    const length = Math.max(MIN_ARC, share - gap);
    const offset = -(start + gap / 2);
    start += share;
    return { ...segment, index, length, offset, percent: Math.round((segment.value / total) * PERCENT) };
  });
  return { total, arcs };
}

/** @param {BarChartItem} item */
function currentAttribute(item) {
  return item.isCurrent ? ' data-current=""' : "";
}

/**
 * @param {BarChartOptions} options
 * @param {(value: number) => string} format
 */
function barTableMarkup(options, format) {
  const { label, data, categoryHeader = "Item", valueHeader = "Value", currentLabel = "current" } = options;
  const rows = data.map((item) => {
    const name = item.isCurrent ? `${item.label} (${currentLabel})` : item.label;
    return `<tr><th scope="row">${escapeHtml(name)}</th><td>${escapeHtml(format(item.value))}</td></tr>`;
  });
  const head = `<tr><th scope="col">${escapeHtml(categoryHeader)}</th><th scope="col">${escapeHtml(valueHeader)}</th></tr>`;
  return `<div class="pz-sr"><table><caption>${escapeHtml(label)}</caption><thead>${head}</thead><tbody>${rows.join("")}</tbody></table></div>`;
}

/**
 * The markup that goes inside `<figure class="pz-bars">` for the given data.
 * @param {BarChartOptions} options
 * @returns {string}
 */
export function barChartMarkup(options) {
  const { label, data, format = String, emptyMessage = "No data yet." } = options;
  const caption = `<figcaption class="pz-label">${escapeHtml(label)}</figcaption>`;
  if (data.length === 0) return `${caption}<p class="pz-hint">${escapeHtml(emptyMessage)}</p>`;
  const heights = computeBarHeights(data.map((item) => item.value));
  const columns = data.map((item, index) => {
    const value = `<span class="pz-bars__value">${escapeHtml(format(item.value))}</span>`;
    return `<div class="pz-bars__col">${value}<span class="pz-bars__bar"${currentAttribute(item)} style="--pz-v:${heights[index]}"></span></div>`;
  });
  const ticks = data.map((item) => `<span class="pz-bars__tick"${currentAttribute(item)}>${escapeHtml(item.label)}</span>`);
  const count = `style="--pz-n:${data.length}" aria-hidden="true"`;
  const plot = `<div class="pz-bars__plot" ${count}>${columns.join("")}</div>`;
  const axis = `<div class="pz-bars__axis" ${count}>${ticks.join("")}</div>`;
  return `${caption}${plot}${axis}${barTableMarkup(options, format)}`;
}

/** @param {DonutArc} arc */
function arcMarkup(arc) {
  const centre = VIEW_SIZE / 2;
  const dashes = `stroke-dasharray="${arc.length} ${PATH_LENGTH - arc.length}" stroke-dashoffset="${arc.offset}"`;
  return `<circle class="pz-donut__arc" cx="${centre}" cy="${centre}" r="${RADIUS}" pathLength="${PATH_LENGTH}" ${dashes} style="--pz-i:${arc.index}"></circle>`;
}

/**
 * @param {DonutArc} arc
 * @param {(value: number) => string} format
 */
function legendItemMarkup(arc, format) {
  const swatch = `<span class="pz-donut__swatch" style="--pz-i:${arc.index}" aria-hidden="true"></span>`;
  const name = `<span class="pz-donut__name">${escapeHtml(arc.label)}</span>`;
  const value = `<span class="pz-donut__value">${escapeHtml(format(arc.value))}</span>`;
  return `<li class="pz-donut__item">${swatch}${name}${value}<span class="pz-donut__share">${arc.percent}%</span></li>`;
}

/**
 * The markup that goes inside `<figure class="pz-donut">` for the given segments.
 * @param {DonutChartOptions} options
 * @returns {string}
 */
export function donutChartMarkup(options) {
  const { label, segments, totalLabel = "Total", format = String, otherLabel = "Other", emptyMessage = "No data yet." } = options;
  const caption = `<figcaption class="pz-label">${escapeHtml(label)}</figcaption>`;
  const { total, arcs } = computeDonutArcs(segments, otherLabel);
  if (arcs.length === 0) return `${caption}<p class="pz-hint">${escapeHtml(emptyMessage)}</p>`;
  const svg = `<svg class="pz-donut__svg" viewBox="0 0 ${VIEW_SIZE} ${VIEW_SIZE}" aria-hidden="true">${arcs.map(arcMarkup).join("")}</svg>`;
  const totalText = `<span class="pz-donut__total">${escapeHtml(format(total))}</span>`;
  const centre = `<p class="pz-donut__centre">${totalText}<span class="pz-donut__total-label">${escapeHtml(totalLabel)}</span></p>`;
  const legend = `<ul class="pz-donut__legend">${arcs.map((arc) => legendItemMarkup(arc, format)).join("")}</ul>`;
  return `${caption}<div class="pz-donut__body"><div class="pz-donut__ring">${svg}${centre}</div>${legend}</div>`;
}

/**
 * Redraws a `<figure class="pz-bars">` from data, for charts whose numbers arrive at runtime.
 * @param {Element} figure
 * @param {BarChartOptions} options
 */
export function renderBarChart(figure, options) {
  figure.innerHTML = barChartMarkup(options);
}

/**
 * Redraws a `<figure class="pz-donut">` from data, for charts whose numbers arrive at runtime.
 * @param {Element} figure
 * @param {DonutChartOptions} options
 */
export function renderDonutChart(figure, options) {
  figure.innerHTML = donutChartMarkup(options);
}
