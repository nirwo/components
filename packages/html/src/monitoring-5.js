/*
 * Monitoring DOM helpers and the setters for StatusGlyph, StatusHeadline and HealthTile. Setters take the same fields as the React props and update the markup in
 * place, so entrance animations do not replay; rows are matched to data by `data-pz-id`.
 */
import { requirePart } from "./core-3.js";
import { glyphModel, headlineModel, tileModel } from "./monitoring-2.js";
import { createPart, setText } from "./widgets-3.js";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const TILE_STOP_OPACITY = 0.32;

let gradientCount = 0;

/**
 * @param {string} tagName
 * @param {Record<string, string | number>} [attributes]
 * @returns {SVGElement}
 */
export function svgPart(tagName, attributes = {}) {
  const part = document.createElementNS(SVG_NAMESPACE, tagName);
  for (const [name, value] of Object.entries(attributes)) part.setAttribute(name, String(value));
  return part;
}

/**
 * @param {Element} element
 * @param {string} name
 * @param {string} value
 * @returns {Element} the same element
 */
export function withAttribute(element, name, value) {
  element.setAttribute(name, value);
  return element;
}

/** @returns {string} an id for a gradient drawn by script, unique on the page */
export function nextGradientId() {
  gradientCount += 1;
  return `pz-monitor-gradient-${gradientCount}`;
}

/**
 * Brings `parent`'s children matching `selector` in line with `items`, in order, before `before`.
 * With `keyOf`, children are matched by `data-pz-id` (new ones get it) or by `keyOfElement` when
 * given (then `update` writes the key); without, by position.
 * @template Item
 * @param {Element} parent
 * @param {ReadonlyArray<Item>} items
 * @param {{ selector: string, create: (item: Item) => Element, update: (element: Element, item: Item) => void, keyOf?: (item: Item) => string, keyOfElement?: (element: Element) => string, before?: Element | null }} options
 */
export function syncChildren(parent, items, { selector, create, update, keyOf, keyOfElement, before = null }) {
  const current = [...parent.children].filter((child) => child.matches(selector));
  const readKey = keyOfElement ?? ((child) => child.getAttribute("data-pz-id"));
  const old = new Map(current.map((child, index) => [keyOf ? readKey(child) : index, child]));
  const next = items.map((item, index) => {
    const key = keyOf ? keyOf(item) : index;
    const element = old.get(key) ?? create(item);
    old.delete(key);
    if (keyOf && !keyOfElement) element.setAttribute("data-pz-id", key);
    update(element, item);
    return element;
  });
  old.forEach((element) => element.remove());
  let reference = before;
  for (let index = next.length - 1; index >= 0; index -= 1) {
    const element = next[index];
    if (element.parentNode !== parent || element.nextElementSibling !== reference) parent.insertBefore(element, reference);
    reference = element;
  }
}

/**
 * Adds, updates or removes an optional part, the way React renders `{condition ? <Part/> : null}`.
 * @param {{ host: Element, selector: string, place: (part: Element) => void }} slot where it lives
 * @param {boolean} isWanted
 * @param {{ create: () => Element, update?: (part: Element) => void }} make
 * @returns {Element | null}
 */
export function syncOptional({ host, selector, place }, isWanted, { create, update }) {
  let part = host.querySelector(selector);
  if (!isWanted) {
    part?.remove();
    return null;
  }
  if (!part) {
    part = create();
    place(part);
  }
  update?.(part);
  return part;
}

/**
 * Renames a panel, like a new `title` (or `name`) prop. Leaves it as it is when `text` is undefined.
 * @param {Element} panel
 * @param {string | undefined} text
 */
export function setTitle(panel, text) {
  if (text !== undefined) setText(requirePart(panel, ".pz-widget__title"), text);
}

/** @returns {HTMLElement} an empty `.pz-glyph`, to be filled by setStatusGlyph */
export function createGlyph() {
  const glyph = createPart("span", "pz-glyph");
  const mark = createPart("span", "pz-glyph__mark");
  mark.setAttribute("aria-hidden", "true");
  glyph.append(mark, createPart("span", "pz-sr"));
  return glyph;
}

/**
 * Sets a StatusGlyph's state, like new React props. The words default to Healthy, Degraded, Down
 * or No data; they are always in the markup, visible or for screen readers only.
 * @param {HTMLElement} glyph the `.pz-glyph` element
 * @param {{ status: "ok" | "warn" | "critical" | "unknown", label?: string, isLabelShown?: boolean, isPulsing?: boolean }} props
 */
export function setStatusGlyph(glyph, props) {
  const { status, words, isLabelShown, isPulsing } = glyphModel(props);
  glyph.setAttribute("data-status", status);
  glyph.toggleAttribute("data-pulse", isPulsing);
  const label = requirePart(glyph, ".pz-glyph__mark + span");
  label.className = isLabelShown ? "pz-glyph__label" : "pz-sr";
  setText(label, words);
}

function createAffected() {
  const item = document.createElement("li");
  item.append(createGlyph(), document.createElement("span"));
  return item;
}

function syncHeadlineLists(headline, model) {
  const main = requirePart(headline, ".pz-headline__main");
  const affected = syncOptional({ host: headline, selector: ":scope > .pz-headline__affected", place: (list) => main.after(list) }, model.affected.length > 0, {
    create: () => withAttribute(createPart("ul", "pz-headline__affected"), "aria-label", "Affected services"),
  });
  if (affected) {
    syncChildren(affected, model.affected, {
      selector: "li",
      keyOf: (service) => service.id,
      create: createAffected,
      update: (item, service) => {
        setStatusGlyph(requirePart(item, ".pz-glyph"), { status: service.status, isPulsing: false });
        setText(requirePart(item, ":scope > span:last-child"), service.name);
      },
    });
  }
  const dots = syncOptional({ host: headline, selector: ":scope > .pz-headline__dots", place: (list) => headline.append(list) }, model.dots.length > 0, {
    create: () => withAttribute(createPart("ol", "pz-headline__dots"), "aria-hidden", "true"),
  });
  if (!dots) return;
  syncChildren(dots, model.dots, {
    selector: "li",
    keyOf: (service) => service.id,
    create: () => document.createElement("li"),
    update: (dot, service) => {
      dot.setAttribute("data-status", service.status);
      dot.setAttribute("title", service.title);
      dot.style.setProperty("--pz-index", String(model.dots.indexOf(service)));
    },
  });
}

/**
 * Redraws a StatusHeadline from its services, like new React props: the overall glyph, the written
 * headline (a polite live region, rewritten only when the words change), the affected list and a
 * dot per service. Pass `headline` to replace the written line and `updatedText` for the note.
 * @param {HTMLElement} headline the `.pz-headline` element
 * @param {{ services: ReadonlyArray<{ id: string, name: string, status: "ok" | "warn" | "critical" | "unknown" }>, headline?: string, updatedText?: string }} props
 */
export function setStatusHeadline(headline, props) {
  const model = headlineModel(props);
  headline.setAttribute("data-status", model.overall);
  setStatusGlyph(requirePart(headline, ".pz-headline__main > .pz-glyph"), { status: model.overall, label: model.glyphLabel });
  const title = requirePart(headline, ".pz-headline__title");
  setText(title, model.title);
  syncOptional({ host: title.parentElement, selector: ":scope > .pz-widget__note", place: (note) => title.after(note) }, Boolean(model.updatedText), {
    create: () => createPart("p", "pz-widget__note"),
    update: (note) => setText(note, model.updatedText),
  });
  syncHeadlineLists(headline, model);
}

function createTrace() {
  const trace = createPart("div", "pz-tile__trace");
  trace.setAttribute("aria-hidden", "true");
  const gradientId = nextGradientId();
  const gradient = svgPart("linearGradient", { id: gradientId, x1: 0, y1: 0, x2: 0, y2: 1 });
  for (const [offset, opacity] of [[0, TILE_STOP_OPACITY], [1, 0]]) {
    gradient.append(svgPart("stop", { offset, class: "pz-tile__stop", style: `stop-opacity: ${opacity}` }));
  }
  const svg = svgPart("svg", { preserveAspectRatio: "none" });
  const defs = svgPart("defs");
  defs.append(gradient);
  svg.append(defs, svgPart("path", { class: "pz-tile__area", fill: `url(#${gradientId})` }), svgPart("path", { class: "pz-tile__line" }));
  trace.append(svg, createPart("span", "pz-tile__dot"));
  return trace;
}

function updateTrace(trace, model) {
  requirePart(trace, "svg").setAttribute("viewBox", model.viewBox);
  requirePart(trace, ".pz-tile__area").setAttribute("d", model.area);
  requirePart(trace, ".pz-tile__line").setAttribute("d", model.line);
  const dot = requirePart(trace, ".pz-tile__dot");
  dot.style.insetInlineStart = model.dotStart;
  dot.style.insetBlockStart = model.dotTop;
}

/**
 * Updates a HealthTile, like new React props: status (worked out from `value` and `thresholds`
 * unless `status` is given), the figure and unit, the note and the trace of `history`. `name`
 * renames it; left out, the name stays.
 * @param {HTMLElement} tile the `.pz-tile` element
 * @param {{ name?: string, value: number | null, unit?: string, format?: (value: number) => string, history?: ReadonlyArray<number>, thresholds?: { warn: number, critical: number, direction?: "above" | "below" }, status?: "ok" | "warn" | "critical" | "unknown", note?: string }} props
 */
export function setHealthTile(tile, props) {
  const model = tileModel(props);
  setTitle(tile, props.name);
  tile.setAttribute("data-status", model.status);
  setStatusGlyph(requirePart(tile, ".pz-tile__head > .pz-glyph"), { status: model.status, isLabelShown: true });
  const figure = requirePart(tile, ".pz-tile__figure");
  figure.replaceChildren(model.figure);
  if (model.unitText) figure.append(createPart("span", "pz-tile__unit", model.unitText));
  syncOptional({ host: tile, selector: ":scope > .pz-widget__note", place: (note) => figure.after(note) }, Boolean(model.note), {
    create: () => createPart("p", "pz-widget__note"),
    update: (note) => setText(note, model.note),
  });
  syncOptional({ host: tile, selector: ":scope > .pz-tile__trace", place: (trace) => tile.append(trace) }, Boolean(model.trace), {
    create: createTrace,
    update: (trace) => updateTrace(trace, model.trace),
  });
}
