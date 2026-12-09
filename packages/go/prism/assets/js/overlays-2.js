import { createCloseButton, createIcon } from "./overlays-3.js";

/** @typedef {"neutral" | "success" | "danger"} ToastTone */

/**
 * @typedef {object} ToastOptions
 * @property {string} title
 * @property {string} [description]
 * @property {ToastTone} [tone]
 * @property {{ label: string, onSelect: () => void }} [action] One follow-up, e.g. "Undo". Selecting it also dismisses the toast.
 * @property {number} [duration] Milliseconds before it leaves by itself. 0 keeps it until dismissed.
 */

/**
 * @typedef {object} ToastSettings
 * @property {string} [label] Accessible name of the toast region.
 * @property {string} [dismissLabel] Accessible name of each toast's close button.
 * @property {number} [duration] Default time on screen, in milliseconds.
 */

/** @typedef {{ item: HTMLLIElement, duration: number, timer: number | undefined }} ToastRecord */

const DEFAULT_DURATION_MS = 6000;
/** Must cover the exit transition in overlays.css. */
const EXIT_MS = 260;
const DEFAULT_TONE = "neutral";
const TONE_GLYPHS = { neutral: "info", success: "check", danger: "warning" };
const REGION_SELECTOR = ".pz-toasts";
const LIST_CLASS = "pz-toasts__list";

const settings = { label: "Notifications", dismissLabel: "Dismiss", duration: DEFAULT_DURATION_MS };
/** @type {Set<ToastRecord>} */
const liveToasts = new Set();
/** @type {HTMLElement | null} */
let region = null;
let isHovered = false;
let isFocused = false;

/**
 * Changes the defaults for toasts shown from now on (what ToastProvider's props did in React).
 * @param {ToastSettings} next
 */
export function configureToasts(next) {
  Object.assign(settings, next);
  if (region && next.label !== undefined) region.setAttribute("aria-label", next.label);
}

/** @param {ToastRecord} record */
function startTimer(record) {
  window.clearTimeout(record.timer);
  record.timer = undefined;
  if (isHovered || isFocused || record.duration <= 0) return;
  record.timer = window.setTimeout(() => dismiss(record), record.duration);
}

/** Hovering or focusing the stack holds every countdown; leaving restarts each one in full. */
function setPaused(next) {
  const wasPaused = isHovered || isFocused;
  isHovered = next.isHovered ?? isHovered;
  isFocused = next.isFocused ?? isFocused;
  if (wasPaused === (isHovered || isFocused)) return;
  for (const record of liveToasts) startTimer(record);
}

/** @param {ToastRecord} record */
function dismiss(record) {
  if (!liveToasts.delete(record)) return;
  window.clearTimeout(record.timer);
  record.item.dataset.state = "closing";
  window.setTimeout(() => {
    record.item.remove();
    // Removing the focused close button does not reliably fire focusout, which would leave the stack paused.
    if (region && !region.contains(document.activeElement)) setPaused({ isFocused: false });
  }, EXIT_MS);
}

/** @returns {HTMLElement} */
function createRegion() {
  const section = document.createElement("section");
  section.setAttribute("popover", "manual");
  section.className = "pz-toasts";
  section.setAttribute("aria-label", settings.label);
  const list = document.createElement("ol");
  list.className = LIST_CLASS;
  list.setAttribute("aria-live", "polite");
  list.setAttribute("aria-relevant", "additions text");
  section.append(list);
  // Tokens are scoped to .pz, so the stack has to live inside it to pick up the page's hue.
  (document.querySelector(".pz") ?? document.body).append(section);
  return section;
}

/** @param {HTMLElement} section */
function bindRegion(section) {
  section.addEventListener("pointerenter", () => setPaused({ isHovered: true }));
  section.addEventListener("pointerleave", () => setPaused({ isHovered: false }));
  section.addEventListener("focusin", () => setPaused({ isFocused: true }));
  section.addEventListener("focusout", (event) => {
    if (!section.contains(/** @type {Node | null} */ (event.relatedTarget))) setPaused({ isFocused: false });
  });
}

/** Returns the list toasts go into, creating or adopting the region on first use. */
function ensureList() {
  if (!region || !region.isConnected) {
    region = /** @type {HTMLElement | null} */ (document.querySelector(REGION_SELECTOR)) ?? createRegion();
    bindRegion(region);
    isHovered = false;
    isFocused = false;
  }
  // The top layer keeps the stack above page content and clear of transformed ancestors.
  if (typeof region.showPopover === "function" && !region.matches(":popover-open")) region.showPopover();
  const list = region.querySelector(`.${LIST_CLASS}`);
  if (!list) throw new Error(`Prism toast: the ${REGION_SELECTOR} region on this page has no .${LIST_CLASS} list.`);
  return list;
}

/**
 * @param {string} className
 * @param {string} text
 */
function createLine(className, text) {
  const line = document.createElement("p");
  line.className = className;
  line.dir = "auto";
  line.textContent = text;
  return line;
}

/**
 * @param {ToastOptions} options
 * @param {ToastRecord} record
 */
function createText(options, record) {
  const text = document.createElement("div");
  text.className = "pz-toast__text";
  text.append(createLine("pz-toast__title", options.title));
  if (options.description) text.append(createLine("pz-toast__description", options.description));
  if (!options.action) return text;
  const { label, onSelect } = options.action;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pz-btn pz-toast__action";
  button.dataset.variant = "quiet";
  button.dataset.size = "sm";
  button.textContent = label;
  button.addEventListener("click", () => {
    onSelect();
    dismiss(record);
  });
  text.append(button);
  return text;
}

/**
 * @param {ToastOptions} options
 * @param {ToastRecord} record
 */
function fillItem(options, record) {
  const tone = options.tone ?? DEFAULT_TONE;
  const clip = document.createElement("div");
  clip.className = "pz-toasts__clip";
  const card = document.createElement("div");
  card.className = "pz-toast";
  card.dataset.tone = tone;
  if (tone === "danger") card.setAttribute("role", "alert");
  const close = createCloseButton(`${settings.dismissLabel}: ${options.title}`);
  close.addEventListener("click", () => dismiss(record));
  card.append(createIcon(TONE_GLYPHS[tone], "pz-toast__icon"), createText(options, record), close);
  clip.append(card);
  record.item.className = "pz-toasts__item";
  record.item.dataset.state = "open";
  record.item.append(clip);
}

/** @param {ToastOptions} options */
function assertValidOptions(options) {
  if (!options || typeof options.title !== "string" || options.title === "") {
    throw new TypeError("Prism toast: `title` must be a non-empty string.");
  }
  const tone = options.tone ?? DEFAULT_TONE;
  if (!Object.hasOwn(TONE_GLYPHS, tone)) {
    throw new TypeError(`Prism toast: unknown tone "${tone}". Use neutral, success or danger.`);
  }
  if (options.action && (typeof options.action.label !== "string" || typeof options.action.onSelect !== "function")) {
    throw new TypeError("Prism toast: `action` needs a string `label` and an `onSelect` function.");
  }
}

/**
 * Shows a toast. The stack is created on first use (or adopted, if the page already has a
 * `.pz-toasts` region); its timers pause while it is hovered or focused.
 * @param {ToastOptions} options
 */
export function toast(options) {
  assertValidOptions(options);
  const list = ensureList();
  /** @type {ToastRecord} */
  const record = { item: document.createElement("li"), duration: options.duration ?? settings.duration, timer: undefined };
  fillItem(options, record);
  liveToasts.add(record);
  list.append(record.item);
  startTimer(record);
}
