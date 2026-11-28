/** Ten digits and the zero again, so a wheel can turn from 9 to 0 without running backwards. */
const WHEEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const WHEEL_SIZE = 10;
const DEFAULT_LOCALE = "en-US";
const VALUE_ATTRIBUTE = "data-pz-value";
const TURN_PROPERTY = "--pz-odo-turn";
const PLACE_PROPERTY = "--pz-odo-place";

/**
 * @typedef {{ key: string, char: string, isDigit: boolean, place: number }} Column
 * @typedef {{ value: number, turns: Map<string, number>, formatter: Intl.NumberFormat, firstKeys: Set<string> | null,
 *   columns: Map<string, HTMLElement>, readable: HTMLElement, visual: HTMLElement }} Odometer
 */

/** @type {WeakMap<Element, Odometer>} */
const odometers = new WeakMap();

/** @param {string} char */
function isAsciiDigit(char) {
  return char >= "0" && char <= "9";
}

/**
 * One column per character, keyed by place value so the units wheel stays the units wheel.
 * @param {Intl.NumberFormatPart[]} parts
 * @returns {Column[]}
 */
function toColumns(parts) {
  const integerDigits = parts.filter((part) => part.type === "integer").reduce((sum, part) => sum + part.value.length, 0);
  /** @type {Record<string, number>} */
  const seen = {};
  let place = integerDigits;
  let fraction = 0;

  return parts.flatMap((part) =>
    Array.from(part.value, (char) => {
      if (part.type === "integer") {
        place -= 1;
        return { key: `i${place}`, char, isDigit: isAsciiDigit(char), place };
      }
      if (part.type === "fraction") {
        fraction += 1;
        return { key: `f${fraction}`, char, isDigit: isAsciiDigit(char), place: 0 };
      }
      if (part.type === "group") return { key: `g${place}`, char, isDigit: false, place };
      seen[part.type] = (seen[part.type] ?? 0) + 1;
      return { key: `${part.type}${seen[part.type]}`, char, isDigit: false, place: 0 };
    }),
  );
}

/**
 * Where a wheel should stop: forwards to the digit when the value rose, backwards when it fell.
 * @param {number | undefined} from
 * @param {number} digit
 * @param {boolean} isRising
 */
function nextTurn(from, digit, isRising) {
  if (from === undefined) return digit;
  const shown = ((from % WHEEL_SIZE) + WHEEL_SIZE) % WHEEL_SIZE;
  if (shown === digit) return from;
  const forward = (digit - shown + WHEEL_SIZE) % WHEEL_SIZE;
  return isRising ? from + forward : from - (WHEEL_SIZE - forward);
}

/** @param {string} className @param {string} [text] */
function span(className, text = "") {
  const element = document.createElement("span");
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

/** @param {Column} column */
function buildColumn(column) {
  if (!column.isDigit) return span("pz-odometer__symbol");
  const digit = span("pz-odometer__digit");
  const pane = span("pz-odometer__window");
  const wheel = span("pz-odometer__wheel");
  wheel.append(...WHEEL.map((face) => span("", face)));
  pane.append(wheel);
  digit.append(span("pz-odometer__rest"), pane);
  return digit;
}

/**
 * Writes one column's character and, for a digit, where its wheel stops.
 * @param {HTMLElement} element
 * @param {Column} column
 * @param {number} turn
 */
function paintColumn(element, column, turn) {
  if (!column.isDigit) {
    element.textContent = column.char;
    return;
  }
  const wheel = /** @type {HTMLElement} */ (element.querySelector(".pz-odometer__wheel"));
  /** @type {HTMLElement} */ (element.firstElementChild).textContent = column.char;
  wheel.style.setProperty(TURN_PROPERTY, String(turn));
  wheel.style.setProperty(PLACE_PROPERTY, String(column.place));
}

/**
 * The element for a column: the one already showing that place, or a new one put in order.
 * Existing columns are never moved, so a wheel that is turning keeps turning.
 * @param {Odometer} odometer
 * @param {Column} column
 * @param {Element | null} cursor the element that should come next
 */
function columnElement(odometer, column, cursor) {
  const existing = odometer.columns.get(column.key);
  if (existing) return existing;
  const element = buildColumn(column);
  if (odometer.firstKeys && !odometer.firstKeys.has(column.key)) element.setAttribute("data-new", "");
  odometer.columns.set(column.key, element);
  odometer.visual.insertBefore(element, cursor);
  return element;
}

/**
 * @param {Odometer} odometer
 * @param {number} value
 */
function renderOdometer(odometer, value) {
  const columns = toColumns(odometer.formatter.formatToParts(value));
  const keys = new Set(columns.map((column) => column.key));
  const isRising = value >= odometer.value;
  /** @type {Map<string, number>} */
  const turns = new Map();
  for (const [key, element] of odometer.columns) {
    if (keys.has(key)) continue;
    element.remove();
    odometer.columns.delete(key);
  }
  let cursor = odometer.visual.firstElementChild;
  for (const column of columns) {
    const element = columnElement(odometer, column, cursor);
    if (element === cursor) cursor = cursor.nextElementSibling;
    const turn = nextTurn(odometer.turns.get(column.key), Number(column.char), isRising);
    if (column.isDigit) turns.set(column.key, turn);
    paintColumn(element, column, turn);
  }
  odometer.readable.textContent = odometer.formatter.format(value);
  odometer.value = value;
  odometer.turns = turns;
  odometer.firstKeys ??= keys;
}

/**
 * Builds the wheels from the plain number in the markup. Needs `data-pz-value`.
 * @param {HTMLElement} element
 * @returns {Odometer | null}
 */
function createOdometer(element) {
  const value = Number.parseFloat(element.getAttribute(VALUE_ATTRIBUTE) ?? "");
  if (!Number.isFinite(value)) return null;
  const locale = element.getAttribute("data-pz-locale") ?? DEFAULT_LOCALE;
  const formatter = new Intl.NumberFormat(locale, JSON.parse(element.getAttribute("data-pz-format") ?? "{}"));
  const readable = span("pz-sr");
  readable.setAttribute("aria-live", element.getAttribute("data-pz-announce") === "polite" ? "polite" : "off");
  readable.setAttribute("aria-atomic", "true");
  const visual = span("pz-odometer__visual");
  visual.setAttribute("aria-hidden", "true");
  const odometer = { value, turns: new Map(), formatter, firstKeys: null, columns: new Map(), readable, visual };
  renderOdometer(odometer, value);
  element.replaceChildren(readable, visual);
  odometers.set(element, odometer);
  return odometer;
}

/** @param {HTMLElement} element */
export function initOdometer(element) {
  if (!odometers.has(element)) createOdometer(element);
}

/**
 * Rolls an odometer to a new value: each digit turns forwards when the value rose and backwards
 * when it fell. Also updates `data-pz-value` and the text assistive tech reads.
 * @param {HTMLElement} element the `.pz-odometer` element
 * @param {number} value
 */
export function setOdometerValue(element, value) {
  if (!Number.isFinite(value)) return;
  const known = odometers.get(element);
  element.setAttribute(VALUE_ATTRIBUTE, String(value));
  if (known) renderOdometer(known, value);
  else createOdometer(element);
}
