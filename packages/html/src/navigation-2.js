import { each, emit } from "./ready.js";

const FIRST_PAGE = 1;
const GAP = "gap";
/** A hole of exactly one page is shown as that page, since an ellipsis would take the same room. */
const SINGLE_PAGE_HOLE = 2;
const DEFAULT_SIBLING_COUNT = 1;
const SIBLINGS_ATTRIBUTE = "data-pz-siblings";
const VALUE_ATTRIBUTE = "data-pz-value";
const PAGE_SELECTOR = ".pz-pagination__page";
const CURRENT_PAGE_SELECTOR = `${PAGE_SELECTOR}[aria-current="page"]`;
const STEP_SELECTOR = ":scope > .pz-stepper__list > .pz-stepper__step";
const STATUS_TEXT = { done: "Done", current: "In progress", upcoming: "Not started" };
const MENU_ITEM_SELECTOR = '[role="menuitem"]';

/**
 * First, last and the pages around the current one, with gaps where pages are left out.
 * @param {number} count
 * @param {number} current
 * @param {number} siblingCount
 * @returns {Array<number | typeof GAP>}
 */
function pageEntries(count, current, siblingCount) {
  const shown = new Set([FIRST_PAGE, count]);
  for (let page = current - siblingCount; page <= current + siblingCount; page += 1) {
    if (page >= FIRST_PAGE && page <= count) shown.add(page);
  }
  const entries = [];
  let previous = 0;
  for (const page of [...shown].sort((a, b) => a - b)) {
    const hole = page - previous;
    if (hole === SINGLE_PAGE_HOLE) entries.push(previous + 1);
    if (hole > SINGLE_PAGE_HOLE) entries.push(GAP);
    entries.push(page);
    previous = page;
  }
  return entries;
}

/** @param {HTMLElement} button @returns {number} */
function pageOf(button) {
  return Number(button.textContent);
}

/**
 * The last page button always shows the total, so the markup carries the count.
 * @param {HTMLElement} pagination
 * @returns {number}
 */
function pageCount(pagination) {
  const pages = pagination.querySelectorAll(PAGE_SELECTOR);
  const lastPage = pages[pages.length - 1];
  return lastPage instanceof HTMLElement ? pageOf(lastPage) : 0;
}

/** @param {HTMLElement} pagination @returns {number} */
function currentPage(pagination) {
  const current = pagination.querySelector(CURRENT_PAGE_SELECTOR);
  return current instanceof HTMLElement ? pageOf(current) : FIRST_PAGE;
}

/** @param {number} page @param {boolean} isCurrent @returns {HTMLElement} */
function pageButton(page, isCurrent) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pz-pagination__page";
  button.setAttribute("aria-label", `Page ${page}`);
  if (isCurrent) button.setAttribute("aria-current", "page");
  button.textContent = String(page);
  return button;
}

/** @returns {HTMLElement} */
function gapMarker() {
  const gap = document.createElement("span");
  gap.className = "pz-pagination__gap";
  const dots = document.createElement("span");
  dots.setAttribute("aria-hidden", "true");
  dots.textContent = "…";
  const text = document.createElement("span");
  text.className = "pz-sr";
  text.textContent = "More pages";
  gap.append(dots, text);
  return gap;
}

/**
 * Redraws the page list around `page` and updates Previous and Next. Does not fire `pz:valuechange`.
 * @param {HTMLElement} pagination the `.pz-pagination` element
 * @param {number} page page to show, starting at 1; clamped to the available pages
 */
export function setPage(pagination, page) {
  const list = pagination.querySelector(":scope > .pz-pagination__list");
  const count = pageCount(pagination);
  if (!(list instanceof HTMLElement) || count < FIRST_PAGE) return;
  const current = Math.min(Math.max(page, FIRST_PAGE), count);
  const siblingCount = Number(pagination.getAttribute(SIBLINGS_ATTRIBUTE) ?? DEFAULT_SIBLING_COUNT);
  const hadFocus = list.contains(document.activeElement);

  const items = pageEntries(count, current, siblingCount).map((entry) => {
    const item = document.createElement("li");
    item.append(entry === GAP ? gapMarker() : pageButton(entry, entry === current));
    return item;
  });
  list.replaceChildren(...items);

  const stepButtons = pagination.querySelectorAll(":scope > .pz-btn");
  stepButtons[0]?.setAttribute("aria-disabled", String(current === FIRST_PAGE));
  stepButtons[1]?.setAttribute("aria-disabled", String(current === count));
  // Redrawing replaced the button that was clicked; keep keyboard users where they were.
  if (hadFocus) list.querySelector(CURRENT_PAGE_SELECTOR)?.focus();
}

/** @param {HTMLElement} pagination */
function setupPagination(pagination) {
  /** @param {number} page */
  const goTo = (page) => {
    setPage(pagination, page);
    emit(pagination, "valuechange", { value: page });
  };

  pagination.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("button") : null;
    if (!button) return;
    if (button.matches(PAGE_SELECTOR)) {
      goTo(pageOf(button));
      return;
    }
    const stepButtons = Array.from(pagination.querySelectorAll(":scope > .pz-btn"));
    const current = currentPage(pagination);
    if (button === stepButtons[0] && current > FIRST_PAGE) goTo(current - 1);
    if (button === stepButtons[1] && current < pageCount(pagination)) goTo(current + 1);
  });
}

/** @param {number} index @param {number} currentIndex @returns {keyof typeof STATUS_TEXT} */
function statusOf(index, currentIndex) {
  if (index < currentIndex) return "done";
  if (index === currentIndex) return "current";
  return "upcoming";
}

/** @param {Element} step @param {keyof typeof STATUS_TEXT} status @param {number} index */
function paintStep(step, status, index) {
  step.setAttribute("data-status", status);
  if (status === "current") step.setAttribute("aria-current", "step");
  else step.removeAttribute("aria-current");

  const marker = step.querySelector(".pz-stepper__marker");
  if (marker && status === "done") {
    const check = document.createElement("span");
    check.className = "pz-stepper__check";
    marker.replaceChildren(check);
  } else if (marker) {
    marker.textContent = String(index + 1);
  }
  const statusText = step.querySelector(".pz-stepper__text > .pz-sr");
  if (statusText) statusText.textContent = `(${STATUS_TEXT[status]})`;
}

/**
 * Marks one step as in progress, the steps before it as done and the rest as not started.
 * @param {HTMLElement} stepper the `.pz-stepper` element
 * @param {string} value `data-pz-value` of the step in progress
 */
export function setStep(stepper, value) {
  const steps = Array.from(stepper.querySelectorAll(STEP_SELECTOR));
  const currentIndex = steps.findIndex((step) => step.getAttribute(VALUE_ATTRIBUTE) === value);
  steps.forEach((step, index) => paintStep(step, statusOf(index, currentIndex), index));
}

/** @param {HTMLElement} stepper */
function setupStepper(stepper) {
  stepper.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("button.pz-stepper__item") : null;
    const step = button?.closest(".pz-stepper__step");
    if (!step || !stepper.contains(step)) return;
    const index = Array.from(stepper.querySelectorAll(STEP_SELECTOR)).indexOf(step);
    emit(stepper, "select", { value: step.getAttribute(VALUE_ATTRIBUTE), index });
  });
}

/**
 * Index to focus for a navigation key, or -1 when the key is not one.
 * @param {string} key
 * @param {number} from
 * @param {number} total
 * @returns {number}
 */
function nextItemIndex(key, from, total) {
  if (key === "ArrowDown") return (from + 1) % total;
  if (key === "ArrowUp") return (from - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

/** @param {HTMLElement} list @param {HTMLElement} trigger */
function wireMenuKeys(list, trigger) {
  list.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      list.hidePopover();
      trigger.focus();
      return;
    }
    const nodes = Array.from(list.querySelectorAll(MENU_ITEM_SELECTOR));
    const from = nodes.indexOf(document.activeElement);
    const target = nodes[nextItemIndex(event.key, from, nodes.length)];
    if (!target) return;
    event.preventDefault();
    target.focus();
  });
  trigger.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    list.showPopover();
  });
}

/**
 * Puts the list under its trigger. An open popover sits in the top layer, where it no longer
 * follows the trigger's place in the page, so the position is measured and written as page coordinates.
 * @param {HTMLElement} trigger
 * @param {HTMLElement} list
 */
function placeMenu(trigger, list) {
  const rect = trigger.getBoundingClientRect();
  const isRtl = getComputedStyle(trigger).direction === "rtl";
  const fromRight = document.documentElement.clientWidth - rect.right - window.scrollX;
  list.style.setProperty("--pz-menu-top", `${rect.bottom + window.scrollY}px`);
  list.style.setProperty("--pz-menu-left", isRtl ? "auto" : `${rect.left + window.scrollX}px`);
  list.style.setProperty("--pz-menu-right", isRtl ? `${fromRight}px` : "auto");
}

/** @param {HTMLElement} menu */
function setupMenu(menu) {
  const trigger = menu.querySelector(':scope > [aria-haspopup="menu"]');
  const list = menu.querySelector(":scope > .pz-menu__list");
  if (!(trigger instanceof HTMLElement) || !(list instanceof HTMLElement)) return;

  list.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") placeMenu(trigger, list);
  });
  list.addEventListener("toggle", (event) => {
    const isNowOpen = event.newState === "open";
    trigger.setAttribute("aria-expanded", String(isNowOpen));
    if (isNowOpen) list.querySelector(MENU_ITEM_SELECTOR)?.focus();
  });
  list.addEventListener("click", (event) => {
    const item = event.target instanceof Element ? event.target.closest(MENU_ITEM_SELECTOR) : null;
    if (!item || item.getAttribute("aria-disabled") === "true") return;
    list.hidePopover();
    trigger.focus();
    emit(menu, "select", { value: item.getAttribute(VALUE_ATTRIBUTE) });
  });
  wireMenuKeys(list, trigger);
}

/** @param {ParentNode} root */
export function initPagination(root) {
  each(root, ".pz-pagination", setupPagination);
}

/** @param {ParentNode} root */
export function initStepper(root) {
  each(root, ".pz-stepper", setupStepper);
}

/** @param {ParentNode} root */
export function initMenu(root) {
  each(root, ".pz-menu", setupMenu);
}
