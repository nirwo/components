import { clamp, initPointerEffects, numberAttribute } from "./motion-light-2.js";
import { initLightControls } from "./motion-light-3.js";
import { prefersReducedMotion, watchOnScreen } from "./motion-shared.js";
import { each, emit } from "./ready.js";

export { openIris as irisFrom } from "./iris.js";
export { setRefractionPaused } from "./motion-light-3.js";

const AURORA_SELECTOR = ".pz-aurora";
const BEAM_SELECTOR = ".pz-beam";
const FLIP_SELECTOR = ".pz-flip";
const FLIP_BUTTON_SELECTOR = ".pz-flip__button";
const CONFETTI_SELECTOR = ".pz-confetti";
const CONFETTI_TRIGGER_ATTRIBUTE = "data-pz-confetti-burst";
const ASKED_TO_PAUSE_ATTRIBUTE = "data-pz-paused";
const PAUSED_ATTRIBUTE = "data-paused";
const ACTIVE_ATTRIBUTE = "data-active";
const FLIPPED_ATTRIBUTE = "data-flipped";
const COUNT_ATTRIBUTE = "data-pz-count";
const SPREAD_ATTRIBUTE = "data-pz-spread";

const DEFAULT_COUNT = 28;
const MAX_PER_BURST = 48;
const MAX_LIVE = 96;
const DEFAULT_SPREAD_PX = 120;
const FULL_TURN_RAD = Math.PI * 2;
/** Skews the burst upward, so it reads as thrown rather than dropped. */
const UPWARD_BIAS = 0.45;
const MIN_REACH = 0.35;
const MAX_SPIN_DEG = 540;
const MAX_DELAY_MS = 90;
const LIFETIME_MS = 1400;
/** How far around the anchor bits are painted, in spreads: a little more than the furthest one falls. */
const REACH_PER_SPREAD = 2;
const TONES = ["hue", "warm", "cool", "hue", "spark"];
const SHAPES = ["chip", "dot", "strip"];

/* Aurora and BeamBorder. The loops are CSS; script only stops them while nobody can see them. */

/** Loops that are off-screen or in a hidden tab right now. @type {WeakSet<Element>} */
const unseen = new WeakSet();

/**
 * Keeps `unseen` current for the element and calls `sync` on every change, starting with the
 * state it is in now. Carries on if the element is taken off the page and put back.
 * @param {HTMLElement} element
 * @param {() => void} sync
 */
function watchSeen(element, sync) {
  watchOnScreen(element, (isOnScreen) => {
    if (isOnScreen) unseen.delete(element);
    else unseen.add(element);
    sync();
  });
}

/** @param {HTMLElement} aurora */
function syncAurora(aurora) {
  const isPaused = aurora.hasAttribute(ASKED_TO_PAUSE_ATTRIBUTE) || unseen.has(aurora);
  aurora.toggleAttribute(PAUSED_ATTRIBUTE, isPaused);
}

/**
 * Stops the Aurora's drift where it is, or lets it run again. Sets `data-pz-paused`; the light
 * also stays paused while it is off-screen or the tab is hidden. Fires no event.
 * @param {HTMLElement} aurora the `.pz-aurora` element
 * @param {boolean} isPaused
 */
export function setAuroraPaused(aurora, isPaused) {
  aurora.toggleAttribute(ASKED_TO_PAUSE_ATTRIBUTE, isPaused);
  syncAurora(aurora);
}

/**
 * Starts or stops the bead of light on a BeamBorder. Off, the frame is a plain line. The same as
 * adding or removing `data-active` on the element. Fires no event.
 * @param {HTMLElement} beam the `.pz-beam` element
 * @param {boolean} isActive
 */
export function setBeamActive(beam, isActive) {
  beam.toggleAttribute(ACTIVE_ATTRIBUTE, isActive);
}

/** @param {HTMLElement} aurora */
function setupAurora(aurora) {
  watchSeen(aurora, () => syncAurora(aurora));
}

/** @param {HTMLElement} beam */
function setupBeam(beam) {
  watchSeen(beam, () => beam.toggleAttribute(PAUSED_ATTRIBUTE, unseen.has(beam)));
}

/* FlipCard. */

/**
 * @param {HTMLElement} card
 * @param {"front" | "back"} side
 * @returns {HTMLElement | null}
 */
function faceOf(card, side) {
  return card.querySelector(`:scope > .pz-flip__turn > .pz-flip__face[data-side="${side}"]`);
}

/**
 * Turns a FlipCard to its back or its front and makes the face that cannot be seen inert. If
 * keyboard focus was on the face being hidden, it moves to the other face's button. Does not
 * fire `pz:flippedchange`.
 * @param {HTMLElement} card the `.pz-flip` element
 * @param {boolean} isFlipped true to show the back
 */
export function setFlipped(card, isFlipped) {
  const shown = faceOf(card, isFlipped ? "back" : "front");
  const hidden = faceOf(card, isFlipped ? "front" : "back");
  const isFocusStranded = hidden?.contains(document.activeElement) ?? false;
  card.toggleAttribute(FLIPPED_ATTRIBUTE, isFlipped);
  if (hidden) hidden.inert = true;
  if (shown) shown.inert = false;
  if (!isFocusStranded) return;
  const button = shown?.querySelector(`:scope > ${FLIP_BUTTON_SELECTOR}`);
  if (button instanceof HTMLElement) button.focus();
}

/** @param {HTMLElement} card */
function setupFlipCard(card) {
  setFlipped(card, card.hasAttribute(FLIPPED_ATTRIBUTE));
  card.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest(FLIP_BUTTON_SELECTOR) : null;
    if (!button || button.closest(FLIP_SELECTOR) !== card) return;
    const isFlipped = !card.hasAttribute(FLIPPED_ATTRIBUTE);
    setFlipped(card, isFlipped);
    emit(card, "flippedchange", { isFlipped });
  });
}

/* ConfettiBurst. */

/**
 * @template Item
 * @param {ReadonlyArray<Item>} items
 * @returns {Item}
 */
function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * @param {DOMRect} origin
 * @param {number} spread
 * @returns {HTMLElement}
 */
function createParticle(origin, spread) {
  const particle = document.createElement("i");
  const angle = Math.random() * FULL_TURN_RAD;
  const reach = spread * (MIN_REACH + Math.random() * (1 - MIN_REACH));
  particle.className = "pz-confetti__bit";
  particle.dataset.tone = pick(TONES);
  particle.dataset.shape = pick(SHAPES);
  particle.style.setProperty("--pz-bit-left", `${origin.left}px`);
  particle.style.setProperty("--pz-bit-top", `${origin.top}px`);
  particle.style.setProperty("--pz-bit-x", `${Math.cos(angle) * reach}px`);
  particle.style.setProperty("--pz-bit-y", `${Math.sin(angle) * reach - spread * UPWARD_BIAS}px`);
  particle.style.setProperty("--pz-bit-fall", `${spread}px`);
  particle.style.setProperty("--pz-bit-spin", `${(Math.random() - 1 / 2) * 2 * MAX_SPIN_DEG}deg`);
  particle.style.setProperty("--pz-bit-delay", `${Math.random() * MAX_DELAY_MS}ms`);
  return particle;
}

/**
 * Fires one burst of confetti from where the element sits, reading `data-pz-count` and
 * `data-pz-spread`. The bits remove themselves when they land. Does nothing under reduced
 * motion, so announce the success in text as well.
 * @param {HTMLElement} confetti the `.pz-confetti` element
 */
export function burst(confetti) {
  if (prefersReducedMotion()) return;
  const spread = numberAttribute(confetti, SPREAD_ATTRIBUTE, DEFAULT_SPREAD_PX);
  const count = numberAttribute(confetti, COUNT_ATTRIBUTE, DEFAULT_COUNT);
  const room = MAX_LIVE - confetti.childElementCount;
  const amount = Math.max(0, Math.min(clamp(Math.round(count), 0, MAX_PER_BURST), room));
  const origin = confetti.getBoundingClientRect();
  const bits = Array.from({ length: amount }, () => createParticle(origin, spread));
  confetti.style.setProperty("--pz-confetti-reach", `${Math.max(0, spread) * REACH_PER_SPREAD}px`);
  confetti.append(...bits);
  window.setTimeout(() => bits.forEach((bit) => bit.remove()), LIFETIME_MS);
}

/** @param {HTMLElement} trigger an element with `data-pz-confetti-burst="<id>"` */
function setupConfettiTrigger(trigger) {
  trigger.addEventListener("click", () => {
    const id = trigger.getAttribute(CONFETTI_TRIGGER_ATTRIBUTE) ?? "";
    const confetti = trigger.ownerDocument.getElementById(id);
    if (confetti?.matches(CONFETTI_SELECTOR)) burst(confetti);
  });
}

/**
 * Wires every component of the "light" motion family under `root`: Aurora, BeamBorder, Magnetic,
 * TiltCard, FlipCard, ConfettiBurst, Refraction, HuePicker and SchemeToggle. Safe to call again after adding markup.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, AURORA_SELECTOR, setupAurora);
  each(root, BEAM_SELECTOR, setupBeam);
  each(root, FLIP_SELECTOR, setupFlipCard);
  each(root, `[${CONFETTI_TRIGGER_ATTRIBUTE}]`, setupConfettiTrigger);
  initPointerEffects(root);
  initLightControls(root);
}
