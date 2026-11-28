import { initMenu, initPagination, initStepper } from "./navigation-2.js";
import { each, emit } from "./ready.js";

const TOOLTIP_CONTROL_SELECTOR = "a[href], button, input, select, textarea, [tabindex]";

export { setPage, setStep } from "./navigation-2.js";

const TAB_SELECTOR = ':scope > .pz-tabs__list > [role="tab"]';
const SELECTED_TAB_SELECTOR = '[role="tab"][aria-selected="true"]';
const INDICATOR_CLASS = "pz-tabs__indicator";
const VALUE_ATTRIBUTE = "data-pz-value";

/**
 * The value a tab reports: its `data-pz-value`, or its element id when that is absent.
 * @param {HTMLElement} tab
 * @returns {string}
 */
function tabValue(tab) {
  return tab.getAttribute(VALUE_ATTRIBUTE) ?? tab.id;
}

/** @param {HTMLElement} tabs @returns {HTMLButtonElement[]} */
function tabsOf(tabs) {
  return Array.from(tabs.querySelectorAll(TAB_SELECTOR));
}

/**
 * Index of the next enabled tab in the given direction, wrapping around.
 * @param {HTMLButtonElement[]} tabList
 * @param {number} from
 * @param {number} delta
 * @returns {number}
 */
function stepIndex(tabList, from, delta) {
  for (let offset = 1; offset <= tabList.length; offset += 1) {
    const index = (from + delta * offset + tabList.length * offset) % tabList.length;
    if (!tabList[index]?.disabled) return index;
  }
  return from;
}

/**
 * Which tab a key press should move to, or -1 when the key is not a navigation key.
 * @param {KeyboardEvent} event
 * @param {HTMLElement} list
 * @param {HTMLButtonElement[]} tabList
 * @returns {number}
 */
function targetIndex(event, list, tabList) {
  const from = tabList.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  const isRtl = getComputedStyle(list).direction === "rtl";
  const forward = isRtl ? "ArrowLeft" : "ArrowRight";
  const backward = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === forward) return stepIndex(tabList, from, 1);
  if (event.key === backward) return stepIndex(tabList, from, -1);
  if (event.key === "Home") return stepIndex(tabList, -1, 1);
  if (event.key === "End") return stepIndex(tabList, tabList.length, -1);
  return -1;
}

/**
 * Slides the indicator under the selected tab, creating it on first use.
 * @param {HTMLElement} list
 */
function placeIndicator(list) {
  const selectedTab = list.querySelector(SELECTED_TAB_SELECTOR);
  let indicator = list.querySelector(`:scope > .${INDICATOR_CLASS}`);
  if (!(selectedTab instanceof HTMLElement)) {
    indicator?.remove();
    return;
  }
  if (!(indicator instanceof HTMLElement)) {
    indicator = document.createElement("span");
    indicator.className = INDICATOR_CLASS;
    indicator.setAttribute("aria-hidden", "true");
    list.prepend(indicator);
  }
  indicator.style.setProperty("--pz-x", `${selectedTab.offsetLeft}px`);
  indicator.style.setProperty("--pz-w", `${selectedTab.offsetWidth}px`);
}

/**
 * Shows one tab's panel and hides the others. Does not fire `pz:valuechange`.
 * @param {HTMLElement} tabs the `.pz-tabs` element
 * @param {string} value the tab's `data-pz-value`, or its element id when it has none
 */
export function setTab(tabs, value) {
  for (const tab of tabsOf(tabs)) {
    const isSelected = tabValue(tab) === value;
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute("aria-controls") ?? "");
    if (panel) panel.hidden = !isSelected;
  }
  const list = tabs.querySelector(":scope > .pz-tabs__list");
  if (list instanceof HTMLElement) placeIndicator(list);
}

/** @param {HTMLElement} tabs */
function setupTabs(tabs) {
  const list = tabs.querySelector(":scope > .pz-tabs__list");
  if (!(list instanceof HTMLElement)) return;

  /** @param {HTMLButtonElement} tab */
  const select = (tab) => {
    setTab(tabs, tabValue(tab));
    emit(tabs, "valuechange", { value: tabValue(tab) });
  };

  list.addEventListener("click", (event) => {
    const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
    if (tab instanceof HTMLButtonElement && tab.parentElement === list && !tab.disabled) select(tab);
  });
  list.addEventListener("keydown", (event) => {
    const tabList = tabsOf(tabs);
    const next = tabList[targetIndex(event, list, tabList)];
    if (!next) return;
    event.preventDefault();
    select(next);
    next.focus();
  });

  placeIndicator(list);
  new ResizeObserver(() => placeIndicator(list)).observe(list);
}

/** @param {HTMLElement} siteNav */
function setupSiteNav(siteNav) {
  const toggle = siteNav.querySelector(".pz-sitenav__toggle");
  const panel = siteNav.querySelector(".pz-sitenav__panel");
  if (!(toggle instanceof HTMLElement) || !(panel instanceof HTMLElement)) return;

  const isOpen = () => panel.hasAttribute("data-open");
  /** @param {boolean} shouldOpen */
  const setOpen = (shouldOpen) => {
    panel.toggleAttribute("data-open", shouldOpen);
    toggle.setAttribute("aria-expanded", String(shouldOpen));
  };

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  siteNav.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    toggle.focus();
  });
  panel.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest(".pz-sitenav__link")) setOpen(false);
  });
}

/**
 * Points the wrapped control at the bubble, so a screen reader reads the tooltip with it. Markup
 * that already carries the bubble's id in aria-describedby is left as it is.
 * @param {HTMLElement} tip
 * @param {HTMLElement} bubble
 */
function describeControl(tip, bubble) {
  const control = [...tip.querySelectorAll(TOOLTIP_CONTROL_SELECTOR)].find((node) => !bubble.contains(node));
  if (!control || !bubble.id) return;
  const ids = (control.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (!ids.includes(bubble.id)) control.setAttribute("aria-describedby", [...ids, bubble.id].join(" "));
}

/** @param {HTMLElement} tip */
function setupTooltip(tip) {
  const bubble = tip.querySelector(":scope > .pz-tip__bubble");
  if (!(bubble instanceof HTMLElement)) return;
  describeControl(tip, bubble);

  /** @param {KeyboardEvent} event */
  const onDocumentKeyDown = (event) => {
    if (event.key === "Escape") setOpen(false);
  };
  /** @param {boolean} shouldOpen */
  function setOpen(shouldOpen) {
    bubble.toggleAttribute("data-open", shouldOpen);
    // Escape is only listened for while a tooltip is showing.
    if (shouldOpen) document.addEventListener("keydown", onDocumentKeyDown);
    else document.removeEventListener("keydown", onDocumentKeyDown);
  }

  tip.addEventListener("mouseenter", () => setOpen(true));
  tip.addEventListener("mouseleave", () => setOpen(false));
  tip.addEventListener("focusin", (event) => {
    if (event.target instanceof Element && event.target.matches(":focus-visible")) setOpen(true);
  });
  tip.addEventListener("focusout", () => setOpen(false));
}

/**
 * Wires every navigation component under `root`: Tabs, SiteNav, Tooltip, Pagination, Stepper
 * and Menu. Accordion and Breadcrumbs are native markup and need no wiring.
 * @param {ParentNode} root
 */
export function init(root) {
  each(root, ".pz-tabs", setupTabs);
  each(root, ".pz-sitenav", setupSiteNav);
  each(root, ".pz-tip", setupTooltip);
  initPagination(root);
  initStepper(root);
  initMenu(root);
}
