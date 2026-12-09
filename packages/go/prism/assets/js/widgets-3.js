const PERCENT = 100;

const MAX_RINGS = 3;
const OUTER_RADIUS = 52;
const RING_STEP = 15;
const RING_PATH_LENGTH = 100;

const CHART_WIDTH = 100;
const CHART_HEIGHT = 40;
const CHART_PADDING_Y = 3;
const CHART_MIN_POINTS = 2;
const COORDINATE_DIGITS = 2;

const DAYS_IN_WEEK = 7;
const DEFAULT_HEAT_STEPS = 5;
const DEFAULT_WEEK_START = 1;

/**
 * Writes text only when it differs: rewriting a live region with the same words can make
 * screen readers repeat them.
 * @param {Node} node
 * @param {string} text
 */
export function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

/**
 * @param {string} tagName
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
export function createPart(tagName, className = "", text = "") {
  const part = document.createElement(tagName);
  if (className) part.className = className;
  if (text) part.textContent = text;
  return part;
}

/**
 * Builds the number formatter a widget asked for in its markup: `data-pz-locale` and
 * `data-pz-number-format` (JSON options for Intl.NumberFormat). With neither, numbers print as they are.
 * @param {HTMLElement} element
 * @returns {(value: number) => string}
 */
export function numberFormatOf(element) {
  const { pzLocale, pzNumberFormat } = element.dataset;
  if (!pzLocale && !pzNumberFormat) return String;
  let options = {};
  if (pzNumberFormat) {
    try {
      options = JSON.parse(pzNumberFormat);
    } catch (error) {
      throw new SyntaxError("Prism: data-pz-number-format must be JSON options for Intl.NumberFormat", { cause: error });
    }
  }
  const formatter = new Intl.NumberFormat(pzLocale || undefined, options);
  return (value) => formatter.format(value);
}

/**
 * Numbers for the GoalRings recipe: one entry per ring, outer ring first, at most three.
 * `radius` goes on both circles, `dasharray` on the arc (null means leave the arc out).
 * @param {ReadonlyArray<{ value: number, target: number }>} goals
 * @returns {Array<{ radius: number, percent: number, dasharray: string | null, isReached: boolean }>}
 */
export function goalRingGeometry(goals) {
  return goals.slice(0, MAX_RINGS).map((goal, index) => {
    const percent = goal.target > 0 ? Math.round((goal.value / goal.target) * PERCENT) : 0;
    const filled = Math.min(RING_PATH_LENGTH, Math.max(0, percent));
    return {
      radius: OUTER_RADIUS - index * RING_STEP,
      percent,
      dasharray: filled > 0 ? `${filled} ${RING_PATH_LENGTH}` : null,
      isReached: goal.value >= goal.target,
    };
  });
}

/**
 * Path data for the RevenueCard chart, drawn in a 100 by 40 box.
 * `line` goes on `.pz-revenue__line`, `area` on `.pz-revenue__area`.
 * @param {ReadonlyArray<number>} series readings, oldest first, at least two
 * @returns {{ line: string, area: string, low: number, high: number, viewBox: string }}
 */
export function areaChartPaths(series) {
  if (series.length < CHART_MIN_POINTS) {
    throw new RangeError(`Prism: an area chart needs at least ${CHART_MIN_POINTS} readings, got ${series.length}`);
  }
  const low = Math.min(...series);
  const high = Math.max(...series);
  const span = high - low || 1;
  const stepX = CHART_WIDTH / (series.length - 1);
  const drawable = CHART_HEIGHT - CHART_PADDING_Y * 2;
  const yOf = (reading) => CHART_HEIGHT - CHART_PADDING_Y - ((reading - low) / span) * drawable;
  const line = series
    .map((reading, index) => {
      const command = index ? "L" : "M";
      return `${command}${(index * stepX).toFixed(COORDINATE_DIGITS)} ${yOf(reading).toFixed(COORDINATE_DIGITS)}`;
    })
    .join(" ");
  return {
    line,
    area: `${line} L${CHART_WIDTH} ${CHART_HEIGHT} L0 ${CHART_HEIGHT} Z`,
    low,
    high,
    viewBox: `0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`,
  };
}

const toUtcDate = (date) => new Date(`${date}T00:00:00Z`);
const busiestOf = (days) => days.reduce((best, day) => (day.value > best.value ? day : best));
const totalOf = (days) => days.reduce((sum, day) => sum + day.value, 0);

function mixOf(value, peak, steps) {
  const top = steps - 1;
  const level = value <= 0 || peak <= 0 ? 0 : Math.max(1, Math.ceil((value / peak) * top));
  return `${(level / top) * PERCENT}%`;
}

function summariseWeek(cells) {
  const real = cells.filter((cell) => !cell.isBlank);
  return { start: real[0].date, total: totalOf(real), busiest: busiestOf(real) };
}

/**
 * Numbers for the Heatmap recipe. `cells` are in markup order (week by week, top to bottom), each
 * with the `--pz-mix` to put on its square; `weeks` feeds the screen-reader table.
 * @param {ReadonlyArray<{ date: string, value: number }>} days consecutive YYYY-MM-DD days, oldest first
 * @param {{ steps?: 4 | 5, weekStartsOn?: 0 | 1 }} [options]
 * @returns {{
 *   weekCount: number,
 *   cells: Array<{ date: string | null, value: number, mix: string, isBlank: boolean }>,
 *   legend: string[],
 *   total: number,
 *   busiest: { date: string, value: number },
 *   weeks: Array<{ start: string, total: number, busiest: { date: string, value: number } }>,
 * }}
 */
export function heatmapLayout(days, { steps = DEFAULT_HEAT_STEPS, weekStartsOn = DEFAULT_WEEK_START } = {}) {
  if (days.length === 0) throw new RangeError("Prism: a heatmap needs at least one day");
  const busiest = busiestOf(days);
  const leadCount = (toUtcDate(days[0].date).getUTCDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const blanks = Array.from({ length: leadCount }, () => ({ date: null, value: 0, mix: "0%", isBlank: true }));
  const filled = days.map((day) => ({ ...day, mix: mixOf(day.value, busiest.value, steps), isBlank: false }));
  const cells = [...blanks, ...filled];
  const weeks = [];
  for (let start = 0; start < cells.length; start += DAYS_IN_WEEK) {
    weeks.push(summariseWeek(cells.slice(start, start + DAYS_IN_WEEK)));
  }
  return {
    weekCount: weeks.length,
    cells,
    legend: Array.from({ length: steps }, (_, level) => `${(level / (steps - 1)) * PERCENT}%`),
    total: totalOf(days),
    busiest,
    weeks,
  };
}
