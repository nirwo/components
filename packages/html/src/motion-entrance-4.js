import { prefersReducedMotion, watchOnScreen } from "./motion-shared.js";
import { emit } from "./ready.js";

const DEFAULT_INTERVAL_MS = 2600;
const DEFAULT_PAUSE_LABEL = "Pause rotating text";
const DEFAULT_PLAY_LABEL = "Resume rotating text";
const DEFAULT_NEXT_LABEL = "Show next phrase";

const WORD_SELECTOR = ":scope > .pz-rotator__word";

/**
 * @typedef {{ root: HTMLElement, slot: HTMLElement, current: HTMLElement | null, index: number, isHeld: boolean,
 *   isHovered: boolean, isFocused: boolean, isOnScreen: boolean, timer: number | null, sizer: ResizeObserver }} Rotator
 */

/** @type {WeakMap<Element, Rotator>} */
const rotators = new WeakMap();

/**
 * The phrases as they are right now: they can be added or taken away at any time.
 * @param {Rotator} rotator
 * @returns {HTMLElement[]}
 */
function wordsOf(rotator) {
  return Array.from(rotator.slot.querySelectorAll(WORD_SELECTOR));
}

/** @param {Rotator} rotator */
function fitSlot(rotator) {
  const { current, slot } = rotator;
  if (current?.isConnected) slot.style.setProperty("--pz-rotator-w", `${current.getBoundingClientRect().width}px`);
}

/**
 * The phrase on show changed size, or was taken away: then the phrase now in its place shows at once.
 * @param {Rotator} rotator
 */
function onPhraseResize(rotator) {
  if (rotator.current && rotator.current.parentElement !== rotator.slot) showPhrase(rotator, 0);
  else fitSlot(rotator);
}

/**
 * Keeps the slot exactly as wide as the phrase it shows, for as long as that phrase is on the page.
 * @param {Rotator} rotator
 */
function followWidth(rotator) {
  rotator.sizer.disconnect();
  fitSlot(rotator);
  if (rotator.current?.isConnected) rotator.sizer.observe(rotator.current);
}

/**
 * Shows the phrase `step` places after the current one, among the phrases there are now. If the
 * current phrase was taken away, the one that took its place shows.
 * @param {Rotator} rotator
 * @param {number} step 1 to move on, 0 to show the current phrase
 */
function showPhrase(rotator, step) {
  const words = wordsOf(rotator);
  const count = words.length;
  const from = rotator.current ? words.indexOf(rotator.current) : -1;
  const index = from === -1 ? Math.min(rotator.index, count - 1) : (from + step) % count;
  const previous = (index - 1 + count) % count;
  words.forEach((word, position) => {
    const away = position === previous ? "prev" : "idle";
    word.setAttribute("data-state", position === index ? "current" : away);
  });
  rotator.index = Math.max(index, 0);
  rotator.current = words[index] ?? null;
  followWidth(rotator);
}

/** @param {Rotator} rotator */
function tick(rotator) {
  // Off the page for a moment: the on-screen watch stops the timer if the rotator stays away.
  if (!rotator.root.isConnected) return;
  if (prefersReducedMotion()) {
    syncRotator(rotator);
    return;
  }
  if (wordsOf(rotator).length > 1) rotator.root.setAttribute("data-rolling", "");
  showPhrase(rotator, 1);
}

/**
 * Brings the button's name, the paused mark and the timer in line with the rotator's state.
 * @param {Rotator} rotator
 */
function syncRotator(rotator) {
  const { root, slot } = rotator;
  const isReduced = prefersReducedMotion();
  const toggleLabel = rotator.isHeld
    ? (root.getAttribute("data-pz-play-label") ?? DEFAULT_PLAY_LABEL)
    : (root.getAttribute("data-pz-pause-label") ?? DEFAULT_PAUSE_LABEL);
  const nextLabel = root.getAttribute("data-pz-next-label") ?? DEFAULT_NEXT_LABEL;
  slot.setAttribute("aria-label", isReduced ? nextLabel : toggleLabel);
  slot.toggleAttribute("data-paused", rotator.isHeld && !isReduced);

  const isEngaged = rotator.isHovered || rotator.isFocused;
  // A lone phrase keeps the timer too, so that phrases added later start rolling.
  const isRunning = !rotator.isHeld && !isEngaged && rotator.isOnScreen && !isReduced;
  if (isRunning === (rotator.timer !== null)) return;
  if (rotator.timer !== null) window.clearInterval(rotator.timer);
  const interval = Number.parseFloat(root.getAttribute("data-pz-interval") ?? "") || DEFAULT_INTERVAL_MS;
  rotator.timer = isRunning ? window.setInterval(() => tick(rotator), interval) : null;
}

/** @param {Rotator} rotator */
function pressRotator(rotator) {
  if (prefersReducedMotion()) {
    showPhrase(rotator, 1);
    syncRotator(rotator);
    return;
  }
  rotator.isHeld = !rotator.isHeld;
  syncRotator(rotator);
  emit(rotator.root, "pausedchange", { isPaused: rotator.isHeld });
}

/**
 * Hover and keyboard focus hold the loop still, and so does being off screen, in a hidden tab or
 * off the page. Focus left by a mouse press does not. A rotator put back on the page carries on.
 * @param {Rotator} rotator
 */
function listenToRotator(rotator) {
  const { root, slot } = rotator;
  /** @param {Partial<Rotator>} patch */
  const set = (patch) => {
    Object.assign(rotator, patch);
    syncRotator(rotator);
  };
  root.addEventListener("pointerenter", () => set({ isHovered: true }));
  root.addEventListener("pointerleave", () => set({ isHovered: false }));
  slot.addEventListener("focus", () => set({ isFocused: slot.matches(":focus-visible") }));
  slot.addEventListener("blur", () => set({ isFocused: false }));
  slot.addEventListener("click", () => pressRotator(rotator));
  watchOnScreen(root, (isOnScreen) => {
    followWidth(rotator);
    set({ isOnScreen });
  });
}

/** @param {HTMLElement} root */
export function initRotator(root) {
  const slot = root.querySelector(":scope > .pz-rotator__slot");
  if (!(slot instanceof HTMLElement)) return;
  /** @type {Rotator} */
  const rotator = {
    root,
    slot,
    current: slot.querySelector(`${WORD_SELECTOR}[data-state="current"]`) ?? slot.querySelector(WORD_SELECTOR),
    index: 0,
    isHeld: root.hasAttribute("data-pz-paused"),
    isHovered: false,
    isFocused: false,
    isOnScreen: false,
    timer: null,
    sizer: new ResizeObserver(() => onPhraseResize(rotator)),
  };
  rotators.set(root, rotator);
  showPhrase(rotator, 0);
  listenToRotator(rotator);
}

/**
 * Pauses or resumes a rotating phrase from code, like React's `isPaused` prop. Does not fire
 * `pz:pausedchange`; that event reports the visitor's own presses.
 * @param {HTMLElement} element the `.pz-rotator` element
 * @param {boolean} isPaused
 */
export function setRotatorPaused(element, isPaused) {
  const rotator = rotators.get(element);
  if (!rotator) return;
  rotator.isHeld = isPaused;
  syncRotator(rotator);
}
