import { emit } from "./ready.js";

const TEMPLATE_SLOT = "{value}";
const PERCENT = 100;
const HIGH_RATIO = 0.9;
const DEFAULT_METER_MAX = 100;

/**
 * Finds a required child and fails with the component named, so a mistyped recipe is obvious.
 * @param {Element} host
 * @param {string} selector
 * @returns {HTMLElement}
 */
export function requirePart(host, selector) {
  const part = host.querySelector(selector);
  if (!part) {
    throw new Error(`Prism: <${host.localName} class="${host.className}"> is missing "${selector}". Copy the recipe markup unchanged.`);
  }
  return /** @type {HTMLElement} */ (part);
}

/**
 * Stands in for React's `format` prop: `data-pz-format="{value} LUFS"` turns -16 into "-16 LUFS".
 * @param {number} value
 * @param {string} [template]
 * @returns {string}
 */
export function formatValue(value, template) {
  return template ? template.replace(TEMPLATE_SLOT, String(value)) : String(value);
}

/** @param {HTMLElement} orbit */
export function setupOrbit(orbit) {
  orbit.addEventListener("click", (event) => {
    const node = /** @type {Element} */ (event.target).closest(".pz-orbit__node");
    if (!(node instanceof HTMLElement)) return;
    const nodes = [...orbit.querySelectorAll(".pz-orbit__node")];
    const selectedIndex = nodes.indexOf(node);
    orbit.style.setProperty("--pz-i", String(selectedIndex));
    nodes.forEach((other, index) => {
      other.setAttribute("aria-pressed", String(index === selectedIndex));
      other.toggleAttribute("data-done", index < selectedIndex);
    });
    showOrbitStep(orbit, node);
    emit(orbit, "valuechange", { value: node.dataset.pzId });
  });
}

/**
 * @param {HTMLElement} orbit
 * @param {HTMLElement} node
 */
function showOrbitStep(orbit, node) {
  const centre = requirePart(orbit, ".pz-orbit__centre");
  requirePart(centre, ".pz-orbit__title").textContent = node.dataset.pzLabel ?? "";
  const detail = node.dataset.pzDetail;
  const existing = centre.querySelector(".pz-orbit__detail");
  if (!detail) {
    existing?.remove();
    return;
  }
  const detailElement = existing ?? document.createElement("p");
  detailElement.className = "pz-orbit__detail";
  detailElement.textContent = detail;
  if (!existing) centre.append(detailElement);
}

/**
 * Updates a Meter the way new `value`/`max`/`valueText` props would.
 * @param {HTMLElement} meter the `.pz-meter` element
 * @param {{ value: number, max?: number, valueText?: string }} reading `max` defaults to the
 *   meter's current `aria-valuemax`; `valueText` defaults to a percentage.
 */
export function setMeter(meter, { value, max, valueText }) {
  const bar = requirePart(meter, ".pz-meter__bar");
  const currentMax = Number(bar.getAttribute("aria-valuemax")) || DEFAULT_METER_MAX;
  const wantedMax = max ?? currentMax;
  const safeMax = wantedMax > 0 ? wantedMax : 1;
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const isHigh = ratio >= HIGH_RATIO;
  const reading = valueText ?? `${Math.round(ratio * PERCENT)}%`;

  meter.dataset.state = isHigh ? "high" : "ok";
  requirePart(meter, ".pz-meter__value").textContent = isHigh ? `${reading}, nearly full` : reading;
  bar.setAttribute("aria-valuemax", String(safeMax));
  bar.setAttribute("aria-valuenow", String(Math.min(safeMax, Math.max(0, value))));
  bar.setAttribute("aria-valuetext", reading);
  requirePart(meter, ".pz-meter__fill").style.inlineSize = `${ratio * PERCENT}%`;
}

/**
 * Shows or clears a Field's error, like React's `error` prop: the message replaces the hint and
 * the input is marked invalid; clearing brings the hint back.
 * @param {HTMLElement} field the `.pz-field` element
 * @param {string | null} message the error text, or null/"" to clear it
 */
export function setFieldError(field, message) {
  const input = requirePart(field, ".pz-field__input");
  if (message) showFieldError(field, input, message);
  else clearFieldError(field, input);
}

/**
 * @param {HTMLElement} field
 * @param {HTMLElement} input
 * @param {string} message
 */
function showFieldError(field, input, message) {
  let note = /** @type {HTMLElement | null} */ (field.querySelector(".pz-hint"));
  if (!note) {
    note = document.createElement("p");
    note.id = `${input.id}-note`;
    note.className = "pz-hint";
    field.append(note);
    input.setAttribute("aria-describedby", note.id);
  }
  if (!note.hasAttribute("data-error")) note.dataset.pzHint = note.textContent ?? "";
  note.textContent = message;
  note.setAttribute("data-error", "");
  input.setAttribute("aria-invalid", "true");
}

/**
 * @param {HTMLElement} field
 * @param {HTMLElement} input
 */
function clearFieldError(field, input) {
  input.removeAttribute("aria-invalid");
  const note = /** @type {HTMLElement | null} */ (field.querySelector(".pz-hint[data-error]"));
  if (!note) return;
  const hint = note.dataset.pzHint ?? "";
  delete note.dataset.pzHint;
  if (!hint) {
    note.remove();
    input.removeAttribute("aria-describedby");
    return;
  }
  note.textContent = hint;
  note.removeAttribute("data-error");
}
