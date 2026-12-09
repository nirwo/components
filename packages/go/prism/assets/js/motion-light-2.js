import { prefersReducedMotion, watchPresence } from "./motion-shared.js";
import { each } from "./ready.js";

const MAGNETIC_SELECTOR = ".pz-magnetic";
const TILT_SELECTOR = ".pz-tilt";
const STRENGTH_ATTRIBUTE = "data-pz-strength";
const RADIUS_ATTRIBUTE = "data-pz-radius";
const PULLED_ATTRIBUTE = "data-pulled";
const TILTING_ATTRIBUTE = "data-tilting";
const DEFAULT_STRENGTH = 0.35;
const DEFAULT_RADIUS_PX = 80;
const MAX_STRENGTH = 0.6;
const MAX_SHIFT_PX = 16;
const CENTRE = 0.5;
const FULL_SWING = 2;
const PERCENT = 100;
/** Scrolling anywhere on the page can move a component, so listen on the way down to every scroller. */
const SCROLL_OPTIONS = { capture: true, passive: true };

/**
 * @typedef {{ x: number, y: number }} Point
 * @typedef {{ box: DOMRect | null }} Magnet
 */

/**
 * Limits a number to the range between `min` and `max`.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Reads a numeric attribute, falling back when it is absent, empty or not a number.
 * @param {Element} element
 * @param {string} name
 * @param {number} fallback
 * @returns {number}
 */
export function numberAttribute(element, name, fallback) {
  const raw = element.getAttribute(name);
  if (raw === null || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Pointer-follow effects are for mice and pens: a finger has no hover to follow.
 * @param {string} pointerType
 * @returns {boolean}
 */
function canFollowPointer(pointerType) {
  return pointerType !== "touch" && !prefersReducedMotion();
}

/* Magnetic. One set of window listeners serves every magnet that is on the page, and is dropped
   while there is none. A magnet that leaves the page is let go, and taken up again when it is back. */

/** The magnets on the page right now. @type {Map<HTMLElement, Magnet>} */
const magnets = new Map();
let magnetFrame = 0;

/**
 * Works out the lean for a pointer position, or null when the pointer is out of reach.
 * @param {HTMLElement} element
 * @param {DOMRect} box
 * @param {Point} pointer
 * @returns {Point | null}
 */
function pullToward(element, box, pointer) {
  const offsetX = pointer.x - (box.left + box.width / 2);
  const offsetY = pointer.y - (box.top + box.height / 2);
  const radius = numberAttribute(element, RADIUS_ATTRIBUTE, DEFAULT_RADIUS_PX);
  const reach = Math.max(box.width, box.height) / 2 + radius;
  const nearness = 1 - Math.hypot(offsetX, offsetY) / reach;
  if (nearness <= 0) return null;
  const strength = numberAttribute(element, STRENGTH_ATTRIBUTE, DEFAULT_STRENGTH);
  const share = clamp(strength, 0, MAX_STRENGTH) * nearness;
  return {
    x: clamp(offsetX * share, -MAX_SHIFT_PX, MAX_SHIFT_PX),
    y: clamp(offsetY * share, -MAX_SHIFT_PX, MAX_SHIFT_PX),
  };
}

/** @param {HTMLElement} element */
function release(element) {
  if (!element.hasAttribute(PULLED_ATTRIBUTE)) return;
  element.removeAttribute(PULLED_ATTRIBUTE);
  element.style.removeProperty("--pz-pull-x");
  element.style.removeProperty("--pz-pull-y");
}

/**
 * Leans one magnet toward the pointer, or lets it go when the pointer is out of reach.
 * @param {HTMLElement} element
 * @param {Magnet} magnet
 * @param {Point} pointer
 */
function lean(element, magnet, pointer) {
  magnet.box ??= element.getBoundingClientRect();
  const pull = pullToward(element, magnet.box, pointer);
  if (!pull) return release(element);
  element.setAttribute(PULLED_ATTRIBUTE, "");
  element.style.setProperty("--pz-pull-x", `${pull.x}px`);
  element.style.setProperty("--pz-pull-y", `${pull.y}px`);
}

/**
 * Leans every magnet toward the pointer and lets go of those that have left the page.
 * @param {Point | null} pointer null for a pointer that magnets do not follow
 */
function leanAll(pointer) {
  for (const [element, magnet] of magnets) {
    if (!element.isConnected) dropMagnet(element);
    else if (pointer) lean(element, magnet, pointer);
  }
}

/** @param {PointerEvent} event */
function followPointer(event) {
  const pointer = canFollowPointer(event.pointerType) ? { x: event.clientX, y: event.clientY } : null;
  cancelAnimationFrame(magnetFrame);
  magnetFrame = requestAnimationFrame(() => leanAll(pointer));
}

function forgetBoxes() {
  for (const magnet of magnets.values()) magnet.box = null;
}

function releaseAll() {
  for (const element of magnets.keys()) release(element);
}

function watchPointer() {
  window.addEventListener("pointermove", followPointer, { passive: true });
  window.addEventListener("scroll", forgetBoxes, SCROLL_OPTIONS);
  window.addEventListener("resize", forgetBoxes, { passive: true });
  document.documentElement.addEventListener("pointerleave", releaseAll);
}

function stopWatchingPointer() {
  cancelAnimationFrame(magnetFrame);
  window.removeEventListener("pointermove", followPointer);
  window.removeEventListener("scroll", forgetBoxes, SCROLL_OPTIONS);
  window.removeEventListener("resize", forgetBoxes);
  document.documentElement.removeEventListener("pointerleave", releaseAll);
}

/** Takes up a magnet, and the window listeners with the first one. @param {HTMLElement} element */
function addMagnet(element) {
  if (magnets.has(element)) return;
  if (magnets.size === 0) watchPointer();
  magnets.set(element, { box: null });
}

/** Lets go of a magnet, and of the window listeners with the last one. @param {HTMLElement} element */
function dropMagnet(element) {
  if (!magnets.delete(element)) return;
  release(element);
  if (magnets.size === 0) stopWatchingPointer();
}

/** @param {HTMLElement} element */
function setupMagnetic(element) {
  if (element.isConnected) addMagnet(element);
  watchPresence(element, (isOnPage) => {
    if (isOnPage) addMagnet(element);
    else dropMagnet(element);
  });
}

/* TiltCard. */

/**
 * Writes the tilt and glare position for a pointer at `point`, as shares of the card's box.
 * @param {HTMLElement} element
 * @param {DOMRect} box
 * @param {Point} point
 */
function writeTilt(element, box, point) {
  const acrossX = clamp((point.x - box.left) / box.width, 0, 1);
  const acrossY = clamp((point.y - box.top) / box.height, 0, 1);
  element.setAttribute(TILTING_ATTRIBUTE, "");
  element.style.setProperty("--pz-tilt-x", String((acrossX - CENTRE) * FULL_SWING));
  element.style.setProperty("--pz-tilt-y", String((acrossY - CENTRE) * FULL_SWING));
  element.style.setProperty("--pz-mx", `${acrossX * PERCENT}%`);
  element.style.setProperty("--pz-my", `${acrossY * PERCENT}%`);
}

/** @param {HTMLElement} element */
function clearTilt(element) {
  element.removeAttribute(TILTING_ATTRIBUTE);
  element.style.removeProperty("--pz-tilt-x");
  element.style.removeProperty("--pz-tilt-y");
}

/**
 * Tilts the card toward the pointer until it leaves. The card's box is measured at most once a
 * frame, and again whenever the page scrolls or resizes under a pointer that is holding still.
 * The window is only listened to while a pointer is over the card, and not after it is removed.
 * @param {HTMLElement} element
 */
function setupTiltCard(element) {
  /** @type {DOMRect | null} */
  let box = null;
  /** @type {Point | null} */
  let point = null;
  let frame = 0;
  const draw = () => {
    if (!point) return;
    box ??= element.getBoundingClientRect();
    writeTilt(element, box, point);
  };
  const settle = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", remeasure, SCROLL_OPTIONS);
    window.removeEventListener("resize", remeasure);
    box = null;
    point = null;
    clearTilt(element);
  };
  function remeasure() {
    if (!element.isConnected) return settle();
    box = null;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }
  element.addEventListener("pointermove", (event) => {
    if (!canFollowPointer(event.pointerType)) return;
    if (!point) {
      window.addEventListener("scroll", remeasure, SCROLL_OPTIONS);
      window.addEventListener("resize", remeasure);
    }
    point = { x: event.clientX, y: event.clientY };
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  });
  element.addEventListener("pointerleave", settle);
  element.addEventListener("pointercancel", settle);
}

/**
 * Wires every Magnetic and TiltCard under `root`.
 * @param {ParentNode} root
 */
export function initPointerEffects(root) {
  each(root, MAGNETIC_SELECTOR, setupMagnetic);
  each(root, TILT_SELECTOR, setupTiltCard);
}
