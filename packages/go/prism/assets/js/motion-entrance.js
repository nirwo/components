import { initOdometer } from "./motion-entrance-2.js";
import { initAnimatedList } from "./motion-entrance-3.js";
import { initRotator } from "./motion-entrance-4.js";
import { createRemovalCheck, prefersReducedMotion } from "./motion-shared.js";
import { each } from "./ready.js";

export { setOdometerValue } from "./motion-entrance-2.js";
export { animateListChange, insertListItem, removeListItem, reorderListItems } from "./motion-entrance-3.js";
export { setRotatorPaused } from "./motion-entrance-4.js";

/** The scroll-linked entrance has finished by the time the element's top passes mid-viewport. */
const SETTLED_MARGIN = "0px 0px -50% 0px";
const SCROLL_TIMELINE_SUPPORT = "animation-timeline: view()";
const SPLIT_MODES = ["word", "char", "line"];
const DEFAULT_SPLIT_MODE = "word";
const WORD_CLASS = "pz-split__word";
const PIECE_CLASS = "pz-split__piece";
const INDEX_PROPERTY = "--pz-i";

/**
 * Copies a millisecond attribute (`data-pz-delay="120"`) into the custom property the styles read.
 * @param {HTMLElement} element
 * @param {string} attribute
 * @param {string} property
 */
function applyMilliseconds(element, attribute, property) {
  const milliseconds = Number.parseFloat(element.getAttribute(attribute) ?? "");
  if (Number.isFinite(milliseconds)) element.style.setProperty(property, `${milliseconds}ms`);
}

/** @param {Element} element */
function isInViewport(element) {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}

/** @param {HTMLElement} element */
function playsOnce(element) {
  return element.getAttribute("data-pz-once") !== "false";
}

/**
 * Decides when an entrance may play and reports `"waiting"`, `"in"` or `null` (leave it alone).
 * An element already on screen is never hidden; one below the fold waits for the scroll. Watching
 * ends when the element is taken off the page, and it keeps the state it had.
 * @param {HTMLElement} element
 * @param {boolean} once
 * @param {(state: "waiting" | "in" | null) => void} apply
 */
function watchEntrance(element, once, apply) {
  const isArmed = !prefersReducedMotion() && !isInViewport(element);
  const hasLeftPage = createRemovalCheck(element);
  let hasBeenSeen = false;
  if (isArmed) apply("waiting");
  const observer = new IntersectionObserver(([entry]) => {
    if (hasLeftPage()) {
      observer.disconnect();
      return;
    }
    if (!entry.isIntersecting) {
      apply(isArmed || hasBeenSeen ? "waiting" : null);
      return;
    }
    hasBeenSeen = true;
    apply("in");
    if (once) observer.disconnect();
  });
  observer.observe(element);
}

/**
 * @param {HTMLElement} element
 * @param {string} attribute
 * @param {string | null} value
 */
function setState(element, attribute, value) {
  if (value === null) element.removeAttribute(attribute);
  else element.setAttribute(attribute, value);
}

/**
 * Where scroll-linked CSS runs the entrance, marks it done once it has passed mid-viewport so it
 * stays put. With stagger the last child decides when all are done.
 * @param {HTMLElement} element
 */
function settleWhenPassed(element) {
  const lastMover = element.hasAttribute("data-stagger") ? (element.lastElementChild ?? element) : element;
  const hasLeftPage = createRemovalCheck(lastMover);
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (hasLeftPage()) return observer.disconnect();
      if (!entry.isIntersecting) return;
      element.setAttribute("data-reveal", "done");
      observer.disconnect();
    },
    { rootMargin: SETTLED_MARGIN },
  );
  observer.observe(lastMover);
}

/** @param {HTMLElement} element */
function setupReveal(element) {
  applyMilliseconds(element, "data-pz-delay", "--pz-reveal-delay");
  applyMilliseconds(element, "data-pz-stagger", "--pz-reveal-stagger");
  if (prefersReducedMotion()) return;
  const once = playsOnce(element);
  if (CSS.supports(SCROLL_TIMELINE_SUPPORT)) {
    if (once) settleWhenPassed(element);
    return;
  }
  watchEntrance(element, once, (state) => setState(element, "data-reveal", state));
}

/** @param {string} word @returns {string[]} */
function toChars(word) {
  if (typeof Intl.Segmenter === "undefined") return Array.from(word);
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (part) => part.segment);
}

/**
 * @param {string} text
 * @param {number | null} index place in the sequence, or null when it is measured later (lines)
 */
function buildPiece(text, index) {
  const piece = document.createElement("span");
  piece.className = PIECE_CLASS;
  piece.textContent = text;
  if (index !== null) piece.style.setProperty(INDEX_PROPERTY, String(index));
  return piece;
}

/**
 * One word of the visual copy; `start` is the index of its first piece.
 * @param {string} word
 * @param {number} start
 * @param {string} by
 */
function buildWord(word, start, by) {
  if (by !== "char") {
    const piece = buildPiece(word, by === "word" ? start : null);
    piece.className = `${WORD_CLASS} ${PIECE_CLASS}`;
    return piece;
  }
  const wrapper = document.createElement("span");
  wrapper.className = WORD_CLASS;
  wrapper.append(...toChars(word).map((char, offset) => buildPiece(char, start + offset)));
  return wrapper;
}

/**
 * @param {string[]} words
 * @param {string} by
 */
function buildVisual(words, by) {
  const visual = document.createElement("span");
  visual.className = "pz-split__visual";
  visual.setAttribute("aria-hidden", "true");
  let start = 0;
  words.forEach((word, index) => {
    if (index > 0) visual.append(" ");
    visual.append(buildWord(word, start, by));
    start += by === "char" ? toChars(word).length : 1;
  });
  return visual;
}

/**
 * Gives every word on the same visual line the same index, so a line arrives as one piece.
 * @param {HTMLElement} element
 */
function indexLines(element) {
  if (element.getAttribute("data-by") !== "line") return;
  const words = Array.from(element.querySelectorAll(`.${WORD_CLASS}`));
  const tops = words.map((word) => word.offsetTop);
  let line = -1;
  let lastTop = Number.NaN;
  words.forEach((word, index) => {
    if (tops[index] !== lastTop) line += 1;
    lastTop = tops[index];
    word.style.setProperty(INDEX_PROPERTY, String(line));
  });
}

/** @param {HTMLElement} element */
function readText(element) {
  const readable = element.querySelector(":scope > .pz-sr");
  return (readable ?? element).textContent ?? "";
}

/** @param {HTMLElement} element @param {string | undefined} requested */
function splitMode(element, requested) {
  const mode = requested ?? element.getAttribute("data-pz-by") ?? element.getAttribute("data-by") ?? "";
  return SPLIT_MODES.includes(mode) ? mode : DEFAULT_SPLIT_MODE;
}

/**
 * Turns an element's plain text into SplitText markup: one copy for assistive tech and the
 * animated pieces, hidden from it. Call it again to change the text or the mode; the new pieces
 * play their entrance. Under reduced motion they simply show.
 * @param {HTMLElement} element the heading or paragraph, with class `pz-split`
 * @param {{ by?: "word" | "char" | "line", text?: string, stagger?: number, delay?: number }} [options]
 *   `by` defaults to `data-pz-by`, then `"word"`; `text` replaces the headline; `stagger` and
 *   `delay` are milliseconds
 */
export function splitText(element, options = {}) {
  const text = (options.text ?? readText(element)).trim();
  const by = splitMode(element, options.by);
  const readable = document.createElement("span");
  readable.className = "pz-sr";
  readable.textContent = text;
  element.setAttribute("data-by", by);
  if (options.stagger !== undefined) element.style.setProperty("--pz-split-stagger", `${options.stagger}ms`);
  if (options.delay !== undefined) element.style.setProperty("--pz-split-delay", `${options.delay}ms`);
  element.replaceChildren(readable, buildVisual(text.split(/\s+/), by));
  indexLines(element);
}

/** @param {HTMLElement} element */
function setupSplit(element) {
  applyMilliseconds(element, "data-pz-delay", "--pz-split-delay");
  applyMilliseconds(element, "data-pz-stagger", "--pz-split-stagger");
  if (element.querySelector(":scope > .pz-split__visual") === null) splitText(element);
  else indexLines(element);
  watchEntrance(element, playsOnce(element), (state) => {
    setState(element, "data-state", state);
    indexLines(element);
  });
}

/**
 * Wires every entrance and text component under `root`: Reveal, SplitText, Odometer,
 * RotatingWords and AnimatedList. Safe to call again after adding markup.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, ".pz-reveal", setupReveal);
  each(root, ".pz-split", setupSplit);
  each(root, ".pz-odometer", initOdometer);
  each(root, ".pz-rotator", initRotator);
  each(root, ".pz-alist", initAnimatedList);
}
