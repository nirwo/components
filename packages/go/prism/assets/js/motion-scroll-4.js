import { currentOf, goTo, lastOf } from "./motion-scroll-3.js";

/** @typedef {import("./motion-scroll-2.js").Carousel} Carousel */

/** Width of one dot's hit area, the smallest comfortable touch target. Matches `--pz-carousel-dot`. */
const DOT_SIZE_PX = 44;
const DEFAULT_DOT_LABEL = "Go to slide {position}";
const DEFAULT_POSITION_LABEL = "{position} of {total}";
const DOT_LABEL_ATTRIBUTE = "data-pz-dot-label";
const POSITION_LABEL_ATTRIBUTE = "data-pz-position-label";
const DOT_SELECTOR = ".pz-carousel__dot";
const REGEXP_SPECIALS = /[.*+?^${}()|[\]\\]/g;

/** Dots that script added, whose names script keeps right. @type {WeakSet<Element>} */
const addedDots = new WeakSet();

/** @param {string} template @param {number} position @param {number} total @returns {string} */
function fillLabel(template, position, total) {
  return template.replace("{position}", String(position)).replace("{total}", String(total));
}

/** One dot per resting position once measured; one per slide before. @param {Carousel} carousel */
function dotCount(carousel) {
  return carousel.isReady ? lastOf(carousel) + 1 : carousel.slides.length;
}

/**
 * A pattern that matches any label made from `template`, whatever the position and the total.
 * @param {string} template
 * @returns {RegExp}
 */
function labelPattern(template) {
  const literal = template.replace(REGEXP_SPECIALS, "\\$&");
  return new RegExp(`^${literal.replace("\\{position\\}", "\\d+").replace("\\{total\\}", "\\d+")}$`);
}

/**
 * Names the slides by position ("2 of 6") once slides were added or taken away. A slide with a
 * name of its own, one that is not a position, keeps it.
 * @param {Carousel} carousel
 */
export function labelSlides(carousel) {
  const template = carousel.root.getAttribute(POSITION_LABEL_ATTRIBUTE) ?? DEFAULT_POSITION_LABEL;
  const pattern = labelPattern(template);
  const total = carousel.slides.length;
  carousel.slides.forEach((slide, slideIndex) => {
    const label = slide.getAttribute("aria-label");
    if (label !== null && !pattern.test(label)) return;
    slide.setAttribute("aria-label", fillLabel(template, slideIndex + 1, total));
  });
}

/** @param {Carousel} carousel @returns {HTMLButtonElement} */
function createDot(carousel) {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "pz-carousel__dot";
  if (carousel.viewport.id) dot.setAttribute("aria-controls", carousel.viewport.id);
  addedDots.add(dot);
  return dot;
}

/**
 * Shows the dots: as many as there are resting positions, the current one marked.
 * @param {Carousel} carousel
 * @param {{ nav: Element, group: HTMLElement, chip: HTMLElement | null, pool: Element[] }} parts
 */
function showDots(carousel, parts) {
  const { nav, group, chip, pool } = parts;
  const count = dotCount(carousel);
  const index = currentOf(carousel);
  const mark = group.querySelector(":scope > .pz-carousel__mark");
  const template = carousel.root.getAttribute(DOT_LABEL_ATTRIBUTE) ?? DEFAULT_DOT_LABEL;
  while (pool.length < count) pool.push(createDot(carousel));
  pool.forEach((dot, dotIndex) => {
    if (dotIndex >= count) dot.remove();
    else if (dot.parentElement !== group) group.insertBefore(dot, mark);
    // The total can be part of the name, so the dots script added are named again on every pass.
    if (addedDots.has(dot)) dot.setAttribute("aria-label", fillLabel(template, dotIndex + 1, count));
    if (dotIndex === index) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
  group.style.setProperty("--pz-carousel-index", String(index));
  if (chip?.isConnected) chip.replaceWith(group);
  else if (!group.isConnected) nav.append(group);
}

/**
 * Shows the position as words, in place of dots that cannot all be a full touch target wide.
 * @param {Carousel} carousel
 * @param {{ nav: Element, group: HTMLElement | null, chip: HTMLElement | null }} parts
 */
function showPosition(carousel, parts) {
  if (!parts.chip) {
    parts.chip = document.createElement("p");
    parts.chip.className = "pz-carousel__position";
  }
  const { nav, group, chip } = parts;
  const template = carousel.root.getAttribute(POSITION_LABEL_ATTRIBUTE) ?? DEFAULT_POSITION_LABEL;
  chip.textContent = fillLabel(template, currentOf(carousel) + 1, dotCount(carousel));
  if (group?.isConnected) group.replaceWith(chip);
  else if (!chip.isConnected) nav.append(chip);
}

/**
 * Wires the position dots. Returns the function that redraws them, or the "2 of 6" chip when the
 * dots do not fit or the markup has none.
 * @param {Carousel} carousel
 * @returns {() => void}
 */
export function setupDots(carousel) {
  const nav = carousel.root.querySelector(":scope > .pz-carousel__nav");
  if (!nav) return () => {};
  const group = nav.querySelector(":scope > .pz-carousel__dots");
  const chip = nav.querySelector(":scope > .pz-carousel__position");
  const pool = group ? Array.from(group.querySelectorAll(`:scope > ${DOT_SELECTOR}`)) : [];
  const parts = { nav, group, chip, pool };

  nav.addEventListener("click", (event) => {
    const index = pool.indexOf(event.target.closest(DOT_SELECTOR));
    if (index >= 0) goTo(carousel, index);
  });
  const sizer = new ResizeObserver(() => carousel.render());
  carousel.parts.push({ wake: () => sizer.observe(nav), sleep: () => sizer.disconnect() });

  return () => {
    const hasRoom = parts.group !== null && nav.clientWidth >= dotCount(carousel) * DOT_SIZE_PX;
    if (hasRoom) showDots(carousel, parts);
    else showPosition(carousel, parts);
  };
}
