// Refraction, HuePicker and SchemeToggle. motion-light.js is the entry: its init() calls this one.
import { openIris } from "./iris.js";
import { createPrismLight } from "./prism-light.js";
import { each, emit } from "./ready.js";

const REFRACTION_SELECTOR = ".pz-refraction";
const PAUSE_SELECTOR = ".pz-refraction__pause button";
const HUES_SELECTOR = ".pz-hues";
const SCHEME_SELECTOR = ".pz-scheme";
/** On a HuePicker or SchemeToggle: the id of the `.pz` element to change, if not the one around it. */
const SCOPE_ATTRIBUTE = "data-pz-scope";
const ASKED_TO_PAUSE_ATTRIBUTE = "data-pz-paused";
const DEFAULT_PLAY_LABEL = "Play light";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/* Refraction. */

/** @type {WeakMap<Element, { sync: () => void }>} */
const refractions = new WeakMap();

/**
 * Stops the light of a Refraction where it is, or lets it run again, and keeps its own button in
 * step. The same as adding or removing `data-pz-paused`. Fires no event.
 * @param {HTMLElement} refraction the `.pz-refraction` element
 * @param {boolean} isPaused
 */
export function setRefractionPaused(refraction, isPaused) {
  refraction.toggleAttribute(ASKED_TO_PAUSE_ATTRIBUTE, isPaused);
  refractions.get(refraction)?.sync();
}

/** @param {HTMLElement} refraction */
function setupRefraction(refraction) {
  const light = createPrismLight(refraction);
  if (!light) return;
  const button = /** @type {HTMLElement | null} */ (refraction.querySelector(PAUSE_SELECTOR));
  const pauseLabel = button?.textContent ?? "";
  const playLabel = button?.dataset.pzPlayLabel ?? DEFAULT_PLAY_LABEL;
  const sync = () => {
    const isPaused = refraction.hasAttribute(ASKED_TO_PAUSE_ATTRIBUTE);
    if (button) button.textContent = isPaused ? playLabel : pauseLabel;
    light.setPaused(isPaused);
  };
  refractions.set(refraction, { sync });
  button?.addEventListener("click", () => setRefractionPaused(refraction, !refraction.hasAttribute(ASKED_TO_PAUSE_ATTRIBUTE)));
  sync();
}

/* HuePicker and SchemeToggle. */

/**
 * @param {HTMLElement} control
 * @returns {HTMLElement}
 */
function scopeOf(control) {
  const id = control.getAttribute(SCOPE_ATTRIBUTE);
  const scope = id === null ? control.closest(".pz") : control.ownerDocument.getElementById(id);
  if (!(scope instanceof HTMLElement)) throw new Error(id === null ? 'No element with class "pz" around it.' : `No element with id "${id}".`);
  return scope;
}

/** <pz-scope> keeps the hue and scheme as props and would write its own back over an attribute. */
const isScopeElement = (/** @type {HTMLElement} */ scope) => scope.localName === "pz-scope";

/** @param {HTMLElement} picker */
function setupHuePicker(picker) {
  const scope = scopeOf(picker);
  const radios = /** @type {HTMLInputElement[]} */ ([...picker.querySelectorAll("input[type=radio]")]);
  if (!radios.some((radio) => radio.checked)) {
    const current = Number.parseFloat(getComputedStyle(scope).getPropertyValue("--pz-hue"));
    const match = radios.find((radio) => Number(radio.value) === current);
    if (match) match.checked = true;
  }
  picker.addEventListener("change", (event) => {
    const radio = /** @type {HTMLInputElement} */ (event.target);
    const value = Number(radio.value);
    openIris(radio, () => {
      if (isScopeElement(scope)) Object.assign(scope, { hue: value });
      else scope.style.setProperty("--pz-hue", String(value));
      emit(picker, "valuechange", { value });
    });
  });
}

/** @param {HTMLElement} scope */
function isDark(scope) {
  const scheme = getComputedStyle(scope).colorScheme;
  const canBeLight = scheme.includes("light") || scheme === "normal";
  return scheme.includes("dark") && (!canBeLight || window.matchMedia(DARK_QUERY).matches);
}

/** @param {HTMLElement} toggle */
function setupSchemeToggle(toggle) {
  const scope = scopeOf(toggle);
  const sync = () => toggle.setAttribute("aria-pressed", String(isDark(scope)));
  sync();
  window.matchMedia(DARK_QUERY).addEventListener("change", sync);
  toggle.addEventListener("click", () => {
    const scheme = isDark(scope) ? "light" : "dark";
    openIris(toggle, () => {
      if (isScopeElement(scope)) Object.assign(scope, { scheme });
      else scope.dataset.scheme = scheme;
      sync();
      emit(toggle, "schemechange", { scheme });
    });
  });
}

/**
 * Wires Refraction, HuePicker and SchemeToggle under `root`.
 * @param {ParentNode} root
 */
export function initLightControls(root) {
  each(root, REFRACTION_SELECTOR, setupRefraction);
  each(root, HUES_SELECTOR, setupHuePicker);
  each(root, SCHEME_SELECTOR, setupSchemeToggle);
}
