import { setupCarousel } from "./motion-scroll-2.js";
import { watchPresence } from "./motion-shared.js";
import { each, emit } from "./ready.js";

export { setCarouselIndex, setCarouselPaused } from "./motion-scroll-2.js";

const PROGRESS_VAR = "--pz-scroll-progress";
const PERCENT = 100;
const PRECISION = 4;
/** A zero-height line across the middle of the viewport: a step is active while it crosses it. */
const MIDLINE_MARGIN = "-50% 0px -50% 0px";
const GRID_SELECTOR = ":scope > .pz-sticky-story__grid";
const STEP_SELECTOR = `${GRID_SELECTOR} > [data-step]`;
const TEXT_SELECTOR = ":scope > .pz-sticky-story__text";
const STEP_ID_ATTRIBUTE = "data-pz-id";
const SPEED_VAR = "--pz-parallax-speed";
const MAX_SPEED = 3;

/** Nearest ancestor that scrolls vertically, or null when the page itself is the scroller. */
function findScroller(element) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const overflow = getComputedStyle(node).overflowY;
    if (overflow === "auto" || overflow === "scroll") return node;
  }
  return null;
}

/** How far the scroller has travelled, from 0 to 1. @param {HTMLElement | null} scroller */
function readProgress(scroller) {
  const box = scroller ?? document.documentElement;
  const distance = box.scrollHeight - box.clientHeight;
  if (distance <= 0) return 0;
  const offset = scroller ? scroller.scrollTop : window.scrollY;
  return Math.min(1, Math.max(0, offset / distance));
}

/**
 * Feeds a progress bar from a scroll position. Where CSS scroll timelines exist the bar moves
 * without script, so this only writes the custom property as a fallback, plus `aria-valuenow`
 * when the bar is a real progressbar. One write per frame at most.
 * @param {HTMLElement} element
 */
function setupScrollProgress(element) {
  const isAnnounced = element.getAttribute("role") === "progressbar";
  const hasTimeline = CSS.supports("animation-timeline: scroll()");
  if (hasTimeline && !isAnnounced) return;
  const scroller = element.dataset.source === "container" ? findScroller(element) : null;
  const target = scroller ?? window;
  let frame = 0;

  const write = () => {
    frame = 0;
    const progress = readProgress(scroller);
    if (!hasTimeline) element.style.setProperty(PROGRESS_VAR, progress.toFixed(PRECISION));
    if (isAnnounced) element.setAttribute("aria-valuenow", String(Math.round(progress * PERCENT)));
  };
  const schedule = () => {
    if (!element.isConnected) {
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      return;
    }
    if (!frame) frame = requestAnimationFrame(write);
  };

  schedule();
  target.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
}

/** @typedef {{ root: HTMLElement, steps: HTMLElement[], active: number }} Story */

/** @param {HTMLElement} root @returns {HTMLElement[]} */
function stepsOf(root) {
  return Array.from(root.querySelectorAll(STEP_SELECTOR));
}

/** Marks one step as the current one. @param {HTMLElement[]} steps @param {number} active */
function markActive(steps, active) {
  steps.forEach((step, index) => step.toggleAttribute("data-active", index === active));
}

/** Makes the step at `index` the current one and reports it. @param {Story} story @param {number} index */
function activateStep(story, index) {
  if (index < 0 || index === story.active) return;
  story.active = index;
  markActive(story.steps, index);
  const step = story.steps[index];
  emit(story.root, "activechange", { id: step.getAttribute(STEP_ID_ATTRIBUTE) ?? step.id, index });
}

/**
 * Reads the steps there are now and watches each one's text cross the middle of the viewport.
 * @param {Story} story
 * @param {IntersectionObserver} observer
 */
function observeSteps(story, observer) {
  observer.disconnect();
  story.steps = stepsOf(story.root);
  // Steps can be taken away while a later one is active: the last one left takes over. A story
  // that had no steps starts on the first one it is given.
  story.active = Math.max(0, Math.min(story.active, story.steps.length - 1));
  markActive(story.steps, story.active);
  story.steps.forEach((step) => {
    const text = step.querySelector(TEXT_SELECTOR);
    if (text) observer.observe(text);
  });
}

/**
 * Tracks which step of a story sits on the middle of the viewport, or holds keyboard focus.
 * `data-enhanced` goes on together with the first reading of the scroll position, so styles that
 * hide inactive media only apply when script runs, and never for a frame with the wrong step showing.
 * The observers stop while the story is off the page and start again when it is back in view.
 * @param {HTMLElement} root
 */
function setupStickyStory(root) {
  const steps = stepsOf(root);
  /** @type {Story} */
  const story = { root, steps, active: Math.max(0, steps.findIndex((step) => step.hasAttribute("data-active"))) };
  const observer = new IntersectionObserver(
    (entries) => {
      const crossing = entries.find((entry) => entry.isIntersecting);
      if (crossing) activateStep(story, story.steps.indexOf(crossing.target.parentElement));
      root.setAttribute("data-enhanced", "");
    },
    { rootMargin: MIDLINE_MARGIN },
  );
  const mutations = new MutationObserver(() => observeSteps(story, observer));
  const grid = root.querySelector(GRID_SELECTOR);
  let isAwake = false;
  const setAwake = (isOnPage) => {
    if (isOnPage === isAwake) return;
    isAwake = isOnPage;
    observer.disconnect();
    mutations.disconnect();
    if (!isOnPage) return;
    observeSteps(story, observer);
    if (grid) mutations.observe(grid, { childList: true });
  };

  setAwake(true);
  watchPresence(root, setAwake);
  // A step that takes keyboard focus becomes the active one, wherever it is on screen.
  root.addEventListener("focusin", (event) => activateStep(story, story.steps.indexOf(event.target.closest("[data-step]"))));
}

/** Keeps a parallax layer's speed between -3 and 3, the range its styles are made for. @param {HTMLElement} layer */
function clampLayerSpeed(layer) {
  const speed = Number(layer.style.getPropertyValue(SPEED_VAR));
  if (Number.isNaN(speed) || Math.abs(speed) <= MAX_SPEED) return;
  layer.style.setProperty(SPEED_VAR, String(Math.sign(speed) * MAX_SPEED));
}

/**
 * Wires every scroll-motion component under `root`: ScrollProgress, StickyStory, Carousel and
 * Parallax. Safe to call again after adding markup.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  each(root, ".pz-scroll-progress", setupScrollProgress);
  each(root, ".pz-sticky-story", setupStickyStory);
  each(root, ".pz-carousel", setupCarousel);
  each(root, ".pz-parallax__layer", clampLayerSpeed);
}
