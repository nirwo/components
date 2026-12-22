import { each, emit } from "./ready.js";
import { wireChatThread, wireNotificationStack } from "./widgets-2.js";
import { numberFormatOf, setText } from "./widgets-3.js";
import { wireRevenueCard } from "./widgets-4.js";

export { appendChatMessage, pushNotification, setChatWriting } from "./widgets-2.js";
export { areaChartPaths, goalRingGeometry, heatmapLayout, numberFormatOf } from "./widgets-3.js";
export { selectRevenueRange } from "./widgets-4.js";

const DEFAULT_ANNOUNCE_MS = 10_000;
// AlertFeed is a widget with an atomic live line too, and monitoring.js looks after that one.
const LIVE_REGION_SELECTOR = ".pz-widget:not(.pz-alerts) > .pz-sr[aria-atomic]";
const LIVE_BADGE_CLASS = "pz-live__badge";

/**
 * @typedef {object} CounterState
 * @property {number} value latest reading
 * @property {{ now: number, before: number }} snapshot what screen readers last heard, and the reading before it
 * @property {number | null} frozen reading held on screen while paused
 * @property {boolean} isPaused
 * @property {number} announceMs
 * @property {string} unit
 * @property {(value: number) => string} format
 * @property {ReturnType<typeof setInterval> | undefined} timer
 * @property {Record<"badge" | "figure" | "trend" | "region" | "button", HTMLElement>} parts
 */

/** @type {WeakMap<Element, CounterState>} */
const counters = new WeakMap();

function describeChange(delta, format) {
  if (delta > 0) return { direction: "up", text: `Up ${format(delta)} from a moment ago` };
  if (delta < 0) return { direction: "down", text: `Down ${format(-delta)} from a moment ago` };
  return { direction: "flat", text: "No change from a moment ago" };
}

/** @param {CounterState} state */
function renderCounter(state) {
  const { parts, snapshot, format, isPaused } = state;
  const shown = isPaused ? (state.frozen ?? snapshot.now) : state.value;
  const change = describeChange(shown - snapshot.before, format);
  parts.badge.dataset.tone = isPaused ? "neutral" : "primary";
  parts.badge.classList.toggle(LIVE_BADGE_CLASS, !isPaused);
  setText(parts.badge, isPaused ? "Paused" : "Live");
  setText(parts.figure, format(shown));
  parts.trend.dataset.direction = change.direction;
  setText(parts.trend, change.text);
  parts.region.setAttribute("aria-live", isPaused ? "off" : "polite");
  setText(parts.region, `${format(snapshot.now)} ${state.unit}`);
  setText(parts.button, isPaused ? "Resume updates" : "Pause updates");
}

/** Screen readers hear the reading on this slow clock, not on every change. */
function startSampling(element, state) {
  state.timer = setInterval(() => {
    if (!element.isConnected) {
      clearInterval(state.timer);
      return;
    }
    if (state.snapshot.now === state.value) return;
    state.snapshot = { now: state.value, before: state.snapshot.now };
    renderCounter(state);
  }, state.announceMs);
}

function applyPaused(element, state, isPaused) {
  state.isPaused = isPaused;
  state.frozen = isPaused ? state.value : null;
  clearInterval(state.timer);
  if (!isPaused) startSampling(element, state);
  renderCounter(state);
}

function findCounterParts(element) {
  const parts = {
    badge: element.querySelector(".pz-widget__head .pz-badge"),
    figure: element.querySelector(".pz-widget__figure"),
    trend: element.querySelector(".pz-trend"),
    region: element.querySelector(":scope > .pz-sr[aria-atomic]"),
    button: element.querySelector("button.pz-widget__action"),
  };
  const missing = Object.keys(parts).filter((name) => !parts[name]);
  return { parts, missing };
}

function setupLiveCounter(element) {
  const value = Number(element.dataset.pzValue);
  const { parts, missing } = findCounterParts(element);
  if (element.dataset.pzValue === undefined || Number.isNaN(value) || missing.length > 0) {
    const problem = missing.length > 0 ? `is missing: ${missing.join(", ")}` : "needs a numeric data-pz-value";
    console.error(`Prism LiveCounter ${problem}`, element);
    return;
  }
  const state = {
    value,
    snapshot: { now: value, before: value },
    frozen: null,
    isPaused: parts.region.getAttribute("aria-live") === "off",
    announceMs: Number(element.dataset.pzAnnounceMs) || DEFAULT_ANNOUNCE_MS,
    unit: element.querySelector(".pz-widget__note")?.textContent ?? "",
    format: numberFormatOf(element),
    timer: undefined,
    parts,
  };
  counters.set(element, state);
  parts.button.addEventListener("click", () => {
    applyPaused(element, state, !state.isPaused);
    emit(element, "pausedchange", { isPaused: state.isPaused });
  });
  if (!state.isPaused) startSampling(element, state);
  renderCounter(state);
}

function counterStateOf(counter) {
  const state = counters.get(counter);
  if (!state) throw new Error("Prism: this element is not a wired LiveCounter. Call init() after adding its markup.");
  return state;
}

/**
 * Feeds a LiveCounter its newest reading. Call it as often as the number changes.
 * @param {HTMLElement} counter the `.pz-widget` element of a LiveCounter
 * @param {number} value
 */
export function setLiveCounterValue(counter, value) {
  const state = counterStateOf(counter);
  state.value = value;
  counter.dataset.pzValue = String(value);
  renderCounter(state);
}

/**
 * Pauses or resumes a LiveCounter from code. Does not fire `pz:pausedchange`; only the button does.
 * @param {HTMLElement} counter the `.pz-widget` element of a LiveCounter
 * @param {boolean} isPaused
 */
export function setLiveCounterPaused(counter, isPaused) {
  const state = counterStateOf(counter);
  if (state.isPaused !== isPaused) applyPaused(counter, state, isPaused);
}

/**
 * Wires every widget found under `root`.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, LIVE_REGION_SELECTOR, (region) => setupLiveCounter(region.parentElement));
  wireNotificationStack(root);
  wireRevenueCard(root);
  wireChatThread(root);
}
