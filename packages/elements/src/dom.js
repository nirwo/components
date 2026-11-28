// DOM helpers shared by every <pz-*> element: safe element creation, ids, and keeping focus.

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const URL_ATTRIBUTES = new Set(["href", "action", "formaction"]);
const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);
const FOCUSABLE_SELECTOR = "a[href], button, input, select, textarea, summary, [tabindex]";

let lastId = 0;

/** Returns an id that is unique on the page, for `for`, `aria-controls` and `aria-labelledby` pairs. */
export function uid(prefix) {
  lastId += 1;
  return `${prefix}-${lastId}`;
}

/**
 * Returns the URL when it is safe to put in a link, otherwise undefined. Link targets come from
 * attributes and JSON, so a `javascript:` URL must never reach an href.
 * @param {unknown} value
 */
export function safeUrl(value) {
  if (value === undefined || value === null) return undefined;
  const text = String(value);
  const protocol = URL.canParse(text, document.baseURI) ? new URL(text, document.baseURI).protocol : null;
  if (protocol && (SAFE_PROTOCOLS.has(protocol) || protocol === location.protocol)) return text;
  console.error(`Prism: refused the link target "${text}". Use an http, https, mailto, tel or relative URL.`);
  return undefined;
}

function applyAttributes(node, attributes) {
  for (const [name, raw] of Object.entries(attributes ?? {})) {
    const value = URL_ATTRIBUTES.has(name) ? safeUrl(raw) : raw;
    if (value === false || value === null || value === undefined) continue;
    node.setAttribute(name, value === true ? "" : String(value));
  }
}

function appendChildren(node, children) {
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

/**
 * Creates an HTML element. Strings passed as children become text nodes, so author-supplied
 * text is never parsed as markup. `true` writes a bare attribute; false, null and undefined skip
 * it. href, action and formaction go through `safeUrl`.
 * @param {string} tag
 * @param {Record<string, unknown>} [attributes]
 * @param {...(Node | string | null | undefined | false | Array<unknown>)} children
 */
export function el(tag, attributes, ...children) {
  const node = document.createElement(tag);
  applyAttributes(node, attributes);
  return appendChildren(node, children);
}

/** Same as `el`, for SVG elements. */
export function svg(tag, attributes, ...children) {
  const node = document.createElementNS(SVG_NAMESPACE, tag);
  applyAttributes(node, attributes);
  return appendChildren(node, children);
}

/** @type {WeakMap<Element, Node[]>} */
const carrierContent = new WeakMap();

/**
 * Child nodes of a data-carrier element such as <pz-tab>. Remembered on first read, because
 * rendering moves them out of the carrier and render() can run again later.
 * @param {Element} carrier
 */
export function contentOf(carrier) {
  if (!carrierContent.has(carrier)) carrierContent.set(carrier, [...carrier.childNodes]);
  return carrierContent.get(carrier);
}

/**
 * Notes which control inside `host` has focus, so a re-render can give it back.
 * @param {Element} host
 * @returns {{ index: number, start: number | null, end: number | null } | null}
 */
export function rememberFocus(host) {
  const active = document.activeElement;
  if (!active || active === host || !host.contains(active)) return null;
  const index = [...host.querySelectorAll(FOCUSABLE_SELECTOR)].indexOf(active);
  return { index, start: active.selectionStart ?? null, end: active.selectionEnd ?? null };
}

/**
 * Focuses the control in the same position as before the render, with its text selection.
 * @param {Element} host
 * @param {ReturnType<typeof rememberFocus>} memo
 */
export function restoreFocus(host, memo) {
  if (!memo || memo.index < 0 || host.contains(document.activeElement)) return;
  const target = host.querySelectorAll(FOCUSABLE_SELECTOR)[memo.index];
  if (!target) return;
  target.focus({ preventScroll: true });
  if (memo.start !== null && typeof target.setSelectionRange === "function") target.setSelectionRange(memo.start, memo.end);
}
