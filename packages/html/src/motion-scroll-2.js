import { currentOf, goTo, lastOf, setupButtons, setupRotation } from "./motion-scroll-3.js";
import { labelSlides, setupDots } from "./motion-scroll-4.js";
import { watchPresence } from "./motion-shared.js";
import { emit } from "./ready.js";

/**
 * Everything one wired carousel knows about itself.
 * @typedef {object} Carousel
 * @property {HTMLElement} root the `.pz-carousel` element
 * @property {HTMLElement} viewport the scrolling row of slides
 * @property {HTMLElement[]} slides
 * @property {number} index first slide in view
 * @property {number} perView slides that fit side by side; 1 until measured
 * @property {boolean} isReady false until the viewport has been measured, so no slide is inert before then
 * @property {number} reported index last sent with `pz:valuechange`
 * @property {HTMLElement | null} held element inside the viewport that holds keyboard focus
 * @property {() => void} render brings buttons, dots, slides and autoplay in line with the state
 * @property {Array<{ wake: () => void, sleep: () => void }>} parts each starts and stops one set of observers and listeners
 * @property {(isOnPage: boolean) => void} setAwake runs the parts while the carousel is on the page and stops them while it is not
 * @property {import("./motion-scroll-3.js").Rotation} [rotation]
 */

/** A slide counts as in view once this much of it shows. */
const VISIBLE_RATIO = 0.6;
/** Scrolling has settled after this long without a scroll event. */
const SETTLE_MS = 140;
const VALUE_ATTRIBUTE = "data-pz-value";
const PAUSED_ATTRIBUTE = "data-pz-paused";
/** Widgets that use the arrow, Home and End keys themselves. */
const KEY_ROLES = [
  "slider",
  "spinbutton",
  "scrollbar",
  "textbox",
  "combobox",
  "listbox",
  "tablist",
  "tab",
  "radiogroup",
  "radio",
  "menu",
  "menubar",
  "grid",
  "tree",
];
const KEY_ELEMENTS = ["input", "textarea", "select", "audio", "video", "[contenteditable]"];
const KEY_USERS = [...KEY_ELEMENTS, ...KEY_ROLES.map((role) => `[role="${role}"]`)].join(", ");

/** @type {WeakMap<Element, Carousel>} */
const carousels = new WeakMap();

/** @param {HTMLElement} viewport @returns {HTMLElement[]} */
function slidesOf(viewport) {
  return Array.from(viewport.children);
}

/** Slides that fit side by side, from the viewport, slide and gap widths. @param {HTMLElement} viewport */
function measurePerView(viewport) {
  const slide = viewport.firstElementChild;
  if (!(slide instanceof HTMLElement) || slide.offsetWidth === 0) return 1;
  const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
  return Math.max(1, Math.round((viewport.clientWidth + gap) / (slide.offsetWidth + gap)));
}

/** The inert part of `root` that `element` sits in, if any. `root` itself does not count. */
function inertPartOf(root, element) {
  const part = element?.closest("[inert]") ?? null;
  return part && part !== root && root.contains(part) ? part : null;
}

/** True when the key was already used, or belongs to a widget inside a slide that uses it. */
function isKeySpokenFor(event, root) {
  const widget = event.target.closest(KEY_USERS);
  return event.defaultPrevented || (widget !== null && root.contains(widget));
}

/**
 * Where an arrow, Home or End key should lead, or null when the key is not one of ours.
 * @param {KeyboardEvent} event
 * @param {Carousel} carousel
 * @returns {number | null}
 */
function keyTarget(event, carousel) {
  if (isKeySpokenFor(event, carousel.root)) return null;
  const index = currentOf(carousel);
  const last = lastOf(carousel);
  const isRtl = getComputedStyle(carousel.root).direction === "rtl";
  const forward = isRtl ? "ArrowLeft" : "ArrowRight";
  const backward = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === forward) return Math.min(last, index + 1);
  if (event.key === backward) return Math.max(0, index - 1);
  if (event.key === "Home") return 0;
  if (event.key === "End") return last;
  return null;
}

/** Slides out of view are inert, and focus never goes down with one. @param {Carousel} carousel */
function renderSlides(carousel) {
  const { viewport, slides, perView, isReady } = carousel;
  const current = currentOf(carousel);
  slides.forEach((slide, slideIndex) => {
    slide.inert = isReady && (slideIndex < current || slideIndex >= current + perView);
  });
  // A slide that scrolls out while it holds focus hands it to the slide now leading, so the keys keep working.
  if (!inertPartOf(viewport, carousel.held)) return;
  carousel.held = null;
  slides[current]?.focus({ preventScroll: true });
}

/** Watches which slides are in view and keeps `index` on the first one. @param {Carousel} carousel */
function watchSlides(carousel) {
  const { viewport } = carousel;
  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= VISIBLE_RATIO) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      const indexes = carousel.slides.flatMap((slide, slideIndex) => (visible.has(slide) ? [slideIndex] : []));
      if (indexes.length === 0 || indexes[0] === carousel.index) return;
      carousel.index = indexes[0];
      carousel.render();
    },
    { root: viewport, threshold: VISIBLE_RATIO },
  );
  const observe = () => {
    observer.disconnect();
    visible.clear();
    carousel.slides = slidesOf(viewport);
    carousel.slides.forEach((slide) => observer.observe(slide));
  };

  // Slides added or taken away later are watched too, and the ones named by position are renamed.
  const mutations = new MutationObserver(() => {
    observe();
    carousel.perView = measurePerView(viewport);
    labelSlides(carousel);
    carousel.render();
  });
  carousel.parts.push({
    wake: () => {
      observe();
      mutations.observe(viewport, { childList: true });
    },
    sleep: () => {
      observer.disconnect();
      mutations.disconnect();
    },
  });
}

/** Fires `pz:valuechange` with the resting index each time native scrolling comes to a stop. */
function watchSettle(carousel) {
  let timer = 0;
  const settle = () => {
    if (carousel.index === carousel.reported) return;
    carousel.reported = carousel.index;
    emit(carousel.root, "valuechange", { value: carousel.index });
  };
  const onScroll = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, SETTLE_MS);
  };
  carousel.viewport.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Remembers which element in the viewport holds keyboard focus, and keeps remembering it just
 * after `inert` has pushed focus out, when the browser has already dropped it to the page.
 * @param {Carousel} carousel
 */
function watchFocus(carousel) {
  const { viewport } = carousel;
  viewport.addEventListener("focusin", (event) => {
    carousel.held = event.target;
  });
  viewport.addEventListener("focusout", (event) => {
    // Focus the person moved is theirs. Focus that `inert` pushed out is still ours to place.
    if (event.relatedTarget || !inertPartOf(viewport, carousel.held)) carousel.held = null;
  });
}

/** Measures how many slides fit, now and whenever the viewport changes size. @param {Carousel} carousel */
function watchSize(carousel) {
  const sizer = new ResizeObserver(() => {
    carousel.perView = measurePerView(carousel.viewport);
    carousel.isReady = true;
    carousel.render();
  });
  carousel.parts.push({ wake: () => sizer.observe(carousel.viewport), sleep: () => sizer.disconnect() });
}

/**
 * Starts the carousel's observers and listeners, stops them when it is taken off the page, and
 * starts them again once it is back and in view.
 * @param {Carousel} carousel
 */
function keepAwake(carousel) {
  let isAwake = false;
  carousel.setAwake = (isOnPage) => {
    if (isOnPage === isAwake) return;
    isAwake = isOnPage;
    carousel.parts.forEach((part) => (isOnPage ? part.wake() : part.sleep()));
    if (isOnPage) carousel.render();
    // A timer or a hidden tab can notice the removal first; then the return must still be reported.
    else recheck();
  };
  const recheck = watchPresence(carousel.root, carousel.setAwake);
  carousel.setAwake(true);
}

/**
 * Wires one `.pz-carousel`: native scroll snapping with buttons, position dots, arrow keys and
 * optional autoplay. It rests while it is off the page and works again when it is put back.
 * @param {HTMLElement} root
 */
export function setupCarousel(root) {
  const viewport = root.querySelector(":scope > .pz-carousel__viewport");
  if (!(viewport instanceof HTMLElement)) throw new Error("A carousel needs a .pz-carousel__viewport.");
  /** @type {Carousel} */
  const carousel = { root, viewport, slides: [], index: 0, perView: 1, isReady: false, reported: 0, held: null, parts: [] };
  const renderers = [renderSlides, setupButtons(carousel), setupDots(carousel), setupRotation(carousel)];
  carousel.render = () => renderers.forEach((render) => render(carousel));
  carousels.set(root, carousel);

  watchSlides(carousel);
  watchSettle(carousel);
  watchFocus(carousel);
  watchSize(carousel);
  keepAwake(carousel);
  root.addEventListener("keydown", (event) => {
    const target = keyTarget(event, carousel);
    if (target === null) return;
    event.preventDefault();
    goTo(carousel, target);
  });

  const initial = Number(root.getAttribute(VALUE_ATTRIBUTE));
  if (initial > 0) goTo(carousel, initial, true);
  carousel.render();
}

/**
 * Scrolls a carousel so the slide at `index` leads, the way a person would with the buttons.
 * `pz:valuechange` fires once the scrolling has come to rest. Before `init` has run it sets the
 * starting slide instead.
 * @param {HTMLElement} element the `.pz-carousel` element
 * @param {number} index slide to lead with, starting at 0; clamped to the slides there are
 */
export function setCarouselIndex(element, index) {
  const carousel = carousels.get(element);
  if (carousel) goTo(carousel, index);
  else element.setAttribute(VALUE_ATTRIBUTE, String(index));
}

/**
 * Holds a carousel's autoplay still from outside, or lets it go again. Same as adding or removing
 * `data-pz-paused`. The visitor's own pause button is separate and is not changed.
 * @param {HTMLElement} element the `.pz-carousel` element
 * @param {boolean} isPaused
 */
export function setCarouselPaused(element, isPaused) {
  element.toggleAttribute(PAUSED_ATTRIBUTE, isPaused);
}
