import { prefersReducedMotion } from "./motion-shared.js";
import { emit } from "./ready.js";

/** @typedef {import("./motion-scroll-2.js").Carousel} Carousel */

/**
 * @typedef {object} Rotation
 * @property {{ hover: boolean, focus: boolean, offscreen: boolean, hidden: boolean, removed: boolean }} blockers
 * @property {boolean} isUserPaused true once the pause button was pressed; only pressing play clears it
 * @property {HTMLButtonElement | null} button the pause button
 * @property {HTMLElement | null} controls where the pause button lives
 * @property {string} pauseLabel
 * @property {number} timer
 * @property {string} key what the running timer was started for
 */

const DEFAULT_INTERVAL_MS = 6000;
const ON_SCREEN_RATIO = 0.5;
const PAUSE_PATH = "M8 5v14M16 5v14";
const PLAY_PATH = "M8 5l11 7-11 7z";
const DEFAULT_PAUSE_LABEL = "Pause slide rotation";
const DEFAULT_PLAY_LABEL = "Start slide rotation";
const AUTOPLAY_ATTRIBUTE = "data-pz-autoplay";
const PAUSED_ATTRIBUTE = "data-pz-paused";
const INTERVAL_ATTRIBUTE = "data-pz-interval";

/** Highest index the leading slide can take. @param {Carousel} carousel @returns {number} */
export function lastOf(carousel) {
  return Math.max(0, carousel.slides.length - carousel.perView);
}

/** Index of the leading slide, kept within reach. @param {Carousel} carousel @returns {number} */
export function currentOf(carousel) {
  return Math.min(carousel.index, lastOf(carousel));
}

/**
 * Scrolls a slide to the leading edge: smoothly, or at once when `isInstant` or under reduced motion.
 * @param {Carousel} carousel
 * @param {number} target
 * @param {boolean} [isInstant]
 */
export function goTo(carousel, target, isInstant = false) {
  const { viewport, slides } = carousel;
  const slide = slides[Math.min(slides.length - 1, Math.max(0, target))];
  const first = slides[0];
  if (!slide || !first) return;
  // The difference of two offsets is signed the same way as scrollLeft, in both directions of text.
  const left = slide.offsetLeft - first.offsetLeft;
  viewport.scrollTo({ left, behavior: isInstant || prefersReducedMotion() ? "auto" : "smooth" });
}

/** @param {HTMLElement} root @param {string} icon @returns {HTMLButtonElement | null} */
function buttonOf(root, icon) {
  const mark = root.querySelector(`:scope > .pz-carousel__bar .pz-carousel__icon[data-icon="${icon}"]`);
  return mark?.closest("button") ?? null;
}

/**
 * Wires the previous and next buttons. Returns the function that keeps their `aria-disabled` right.
 * @param {Carousel} carousel
 * @returns {() => void}
 */
export function setupButtons(carousel) {
  const previous = buttonOf(carousel.root, "prev");
  const next = buttonOf(carousel.root, "next");
  previous?.addEventListener("click", () => goTo(carousel, currentOf(carousel) - 1));
  next?.addEventListener("click", () => goTo(carousel, currentOf(carousel) + 1));

  return () => {
    const current = currentOf(carousel);
    previous?.setAttribute("aria-disabled", String(current === 0));
    next?.setAttribute("aria-disabled", String(current >= lastOf(carousel)));
  };
}

/** False when nothing will ever advance here: autoplay is off, or the visitor asked for less motion. */
function canRotate(carousel) {
  const { root, rotation } = carousel;
  const isWanted = root.hasAttribute(AUTOPLAY_ATTRIBUTE) && rotation.button !== null;
  return isWanted && lastOf(carousel) > 0 && !prefersReducedMotion();
}

/** @param {Carousel} carousel @returns {number} */
function intervalOf(carousel) {
  const interval = Number(carousel.root.getAttribute(INTERVAL_ATTRIBUTE));
  return interval > 0 ? interval : DEFAULT_INTERVAL_MS;
}

/** Advances one position, or back to the start from the end. @param {Carousel} carousel */
function tick(carousel) {
  if (!carousel.root.isConnected) {
    carousel.setAwake(false);
    return;
  }
  if (!canRotate(carousel)) {
    carousel.render();
    return;
  }
  const current = currentOf(carousel);
  goTo(carousel, current >= lastOf(carousel) ? 0 : current + 1);
}

/** Shows the pause button only while there is something to pause. @param {Carousel} carousel */
function renderPauseButton(carousel) {
  const { button, controls, isUserPaused, pauseLabel } = carousel.rotation;
  if (!button || !controls) return;
  if (!canRotate(carousel)) {
    button.remove();
    return;
  }
  if (!button.isConnected) controls.prepend(button);
  const playLabel = carousel.root.getAttribute("data-pz-play-label") ?? DEFAULT_PLAY_LABEL;
  const icon = button.querySelector(".pz-carousel__icon");
  button.setAttribute("aria-label", isUserPaused ? playLabel : pauseLabel);
  icon?.setAttribute("data-icon", isUserPaused ? "play" : "pause");
  icon?.querySelector("path")?.setAttribute("d", isUserPaused ? PLAY_PATH : PAUSE_PATH);
}

/** Starts, restarts or stops the hold timer to match the state. @param {Carousel} carousel */
function renderRotation(carousel) {
  const { root, viewport, rotation } = carousel;
  const isBlocked = Object.values(rotation.blockers).some(Boolean);
  const isHeld = root.hasAttribute(PAUSED_ATTRIBUTE) || rotation.isUserPaused || isBlocked;
  const isRotating = canRotate(carousel) && !isHeld;
  const interval = intervalOf(carousel);
  root.toggleAttribute("data-rotating", isRotating);
  viewport.setAttribute("aria-live", isRotating ? "off" : "polite");
  renderPauseButton(carousel);

  // The hold starts again whenever the position changes, as it does when a person moves the slides.
  const key = `${isRotating}:${interval}:${currentOf(carousel)}`;
  if (key === rotation.key) return;
  rotation.key = key;
  window.clearTimeout(rotation.timer);
  if (isRotating) rotation.timer = window.setTimeout(() => tick(carousel), interval);
}

/** Pause or play, from the button. @param {Carousel} carousel */
function toggleRotation(carousel) {
  const { rotation } = carousel;
  // Pressing play is a clear request: start even though the pointer and focus are on the button.
  if (rotation.isUserPaused) Object.assign(rotation.blockers, { hover: false, focus: false });
  rotation.isUserPaused = !rotation.isUserPaused;
  emit(carousel.root, "pausedchange", { isPaused: rotation.isUserPaused });
  carousel.render();
}

/**
 * Holds rotation still on hover, on keyboard focus, off screen, in a hidden tab and off the page.
 * @param {Carousel} carousel
 */
function watchBlockers(carousel) {
  const { root, rotation } = carousel;
  const block = (patch) => {
    Object.assign(rotation.blockers, patch);
    carousel.render();
  };
  const onVisibility = () => {
    if (root.isConnected) block({ hidden: document.hidden });
    else carousel.setAwake(false);
  };
  const observer = new IntersectionObserver(
    ([entry]) => block({ offscreen: !entry || entry.intersectionRatio < ON_SCREEN_RATIO }),
    { threshold: ON_SCREEN_RATIO },
  );

  root.addEventListener("pointerenter", () => block({ hover: true }));
  root.addEventListener("pointerleave", () => block({ hover: false }));
  root.addEventListener("focusin", () => block({ focus: true }));
  root.addEventListener("focusout", (event) => block({ focus: root.contains(event.relatedTarget) }));
  carousel.parts.push({
    wake: () => {
      observer.observe(root);
      document.addEventListener("visibilitychange", onVisibility);
      Object.assign(rotation.blockers, { hidden: document.hidden, removed: false });
    },
    sleep: () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      block({ removed: true });
    },
  });
}

/**
 * Wires autoplay and its pause button. Returns the function that keeps the timer, the button,
 * `data-rotating` and `aria-live` in line with the state.
 * @param {Carousel} carousel
 * @returns {() => void}
 */
export function setupRotation(carousel) {
  const { root } = carousel;
  const button = buttonOf(root, "pause") ?? buttonOf(root, "play");
  const attributes = new MutationObserver(() => carousel.render());
  const watched = { attributes: true, attributeFilter: [AUTOPLAY_ATTRIBUTE, PAUSED_ATTRIBUTE, INTERVAL_ATTRIBUTE] };
  carousel.rotation = {
    blockers: { hover: false, focus: false, offscreen: false, hidden: document.hidden, removed: false },
    isUserPaused: false,
    button,
    controls: button?.parentElement ?? null,
    pauseLabel: button?.getAttribute("aria-label") ?? DEFAULT_PAUSE_LABEL,
    timer: 0,
    key: "",
  };
  button?.addEventListener("click", () => toggleRotation(carousel));
  watchBlockers(carousel);
  carousel.parts.push({ wake: () => attributes.observe(root, watched), sleep: () => attributes.disconnect() });

  return () => renderRotation(carousel);
}
