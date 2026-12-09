import { prefersReducedMotion } from "./motion-shared.js";

/** A little longer than `--pz-duration-fast`, the length of the exit. */
const EXIT_MS = 200;
const ENTER_OFFSET_PX = 12;
const ENTER_SCALE = "0.96";
const HELD_PROPERTIES = ["transition", "translate", "opacity", "scale"];
const PINNED_PROPERTIES = ["position", "left", "top", "width", "height"];
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
const LEAVING_ATTRIBUTE = "data-leaving";
const PINNED_ATTRIBUTE = "data-pinned";

/**
 * @typedef {{ x: number, y: number, width: number, height: number }} Box
 * @typedef {{ items: HTMLElement[], boxes: Map<HTMLElement, Box>, focused: Element | null }} Snapshot
 */

/** @type {WeakMap<HTMLElement, number>} */
const exitTimers = new WeakMap();

/** @param {HTMLElement} list @returns {HTMLElement[]} */
function itemsOf(list) {
  return Array.from(list.children).filter((node) => node instanceof HTMLElement);
}

/** @param {Element | null} element */
function isStaying(element) {
  return element instanceof HTMLElement && !element.hasAttribute(LEAVING_ATTRIBUTE);
}

/**
 * Layout position inside the list. Unaffected by any transform in flight.
 * @param {HTMLElement} element
 * @returns {Box}
 */
function readBox(element) {
  return { x: element.offsetLeft, y: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight };
}

/**
 * How far a transition in flight has the element displaced right now.
 * @param {HTMLElement} element
 */
function readTranslate(element) {
  const [x = 0, y = 0] = getComputedStyle(element).translate.split(" ").map(Number.parseFloat);
  return { x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 };
}

/**
 * Puts an item back where it was drawn, or in its starting pose if it is new, with transitions
 * off. Returns false when it has not moved and needs no animation.
 * @param {HTMLElement} element
 * @param {Box | undefined} from
 */
function hold(element, from) {
  if (!from) {
    element.style.transition = "none";
    element.style.translate = `0 ${ENTER_OFFSET_PX}px`;
    element.style.opacity = "0";
    element.style.scale = ENTER_SCALE;
    return true;
  }
  const to = readBox(element);
  if (from.x === to.x && from.y === to.y) return false;
  const drift = readTranslate(element);
  element.style.transition = "none";
  element.style.translate = `${from.x - to.x + drift.x}px ${from.y - to.y + drift.y}px`;
  return true;
}

/**
 * Lets held items go: the stylesheet's transitions carry them to their real place.
 * @param {HTMLElement} list
 * @param {HTMLElement[]} held
 */
function release(list, held) {
  if (held.length === 0) return;
  list.getBoundingClientRect();
  for (const element of held) {
    for (const property of HELD_PROPERTIES) element.style.removeProperty(property);
  }
}

/**
 * Lifts a leaving item out of the flow, exactly where it was, so the rest can close the gap.
 * @param {HTMLElement} element
 * @param {Box | undefined} box
 */
function pin(element, box) {
  if (!box || element.hasAttribute(PINNED_ATTRIBUTE)) return;
  element.setAttribute(PINNED_ATTRIBUTE, "");
  element.style.position = "absolute";
  element.style.left = `${box.x}px`;
  element.style.top = `${box.y}px`;
  element.style.width = `${box.width}px`;
  element.style.height = `${box.height}px`;
}

/**
 * Makes a leaving item a normal item again, for when it is added back before its exit ends.
 * @param {HTMLElement} element
 */
function revive(element) {
  window.clearTimeout(exitTimers.get(element));
  exitTimers.delete(element);
  element.removeAttribute(LEAVING_ATTRIBUTE);
  element.removeAttribute(PINNED_ATTRIBUTE);
  element.removeAttribute("aria-hidden");
  element.inert = false;
  for (const property of PINNED_PROPERTIES) element.style.removeProperty(property);
}

/**
 * Keeps a removed item on the page, pinned and fading, and drops it once the exit has finished.
 * @param {HTMLElement} element
 * @param {Box | undefined} box
 */
function startLeaving(element, box) {
  element.setAttribute(LEAVING_ATTRIBUTE, "");
  element.setAttribute("aria-hidden", "true");
  element.inert = true;
  pin(element, box);
  const timer = window.setTimeout(() => {
    exitTimers.delete(element);
    if (element.hasAttribute(LEAVING_ATTRIBUTE)) element.remove();
  }, EXIT_MS);
  exitTimers.set(element, timer);
}

/**
 * Puts removed items back just after the neighbour they used to follow, and returns them. Only an
 * item left with no parent was removed; one that `mutate` put somewhere else was moved, and stays.
 * @param {HTMLElement} list
 * @param {HTMLElement[]} before the items in their order before the change
 * @returns {HTMLElement[]}
 */
function restoreRemoved(list, before) {
  const removed = [];
  /** @type {HTMLElement | null} */
  let tail = null;
  for (const element of before) {
    if (element.parentNode === null) {
      list.insertBefore(element, tail ? tail.nextSibling : list.firstChild);
      removed.push(element);
    }
    tail = element;
  }
  return removed;
}

/**
 * Keeps keyboard focus sensible after the change: off a removed item to its nearest remaining
 * neighbour (else the list), and back on a control whose item was only moved, in this list or out of it.
 * @param {HTMLElement} list
 * @param {Snapshot} snapshot
 */
function settleFocus(list, snapshot) {
  const { focused } = snapshot;
  const owner = snapshot.items.find((element) => element.contains(focused));
  if (!owner || !(focused instanceof HTMLElement) || document.activeElement === focused) return;
  if (isStaying(owner) && owner.parentNode !== null) {
    focused.focus({ preventScroll: true });
    return;
  }
  let after = owner.nextElementSibling;
  while (after && !isStaying(after)) after = after.nextElementSibling;
  let previous = owner.previousElementSibling;
  while (previous && !isStaying(previous)) previous = previous.previousElementSibling;
  const neighbour = after ?? previous;
  /** @type {HTMLElement} */
  const target = neighbour?.querySelector(FOCUSABLE) ?? list;
  target.focus({ preventScroll: true });
}

/**
 * Changes a list with the FLIP animation: measures where every item is, runs `mutate`, then
 * glides the items to their new places. Inside `mutate`, add, remove or reorder the list's
 * `<li class="pz-alist__item">` children with ordinary DOM calls. A removed item is put back for
 * its 200ms exit (inert, `aria-hidden`, `data-leaving`) and then removed for good; an item moved
 * into another element is left where it was put. Under reduced motion the change is immediate.
 * @param {HTMLElement} list the `.pz-alist` element
 * @param {() => void} mutate
 */
export function animateListChange(list, mutate) {
  const items = itemsOf(list).filter(isStaying);
  /** @type {Snapshot} */
  const snapshot = { items, boxes: new Map(items.map((element) => [element, readBox(element)])), focused: document.activeElement };
  mutate();
  for (const element of restoreRemoved(list, items)) startLeaving(element, snapshot.boxes.get(element));
  settleFocus(list, snapshot);
  if (prefersReducedMotion()) return;
  const staying = itemsOf(list).filter(isStaying);
  release(list, staying.filter((element) => hold(element, snapshot.boxes.get(element))));
}

/**
 * Adds an item, which rises and fades in while the others make room. Adding back an item that is
 * still leaving cancels its exit.
 * @param {HTMLElement} list the `.pz-alist` element
 * @param {HTMLElement} item an `<li class="pz-alist__item">`
 * @param {Element | null} [before] the item to insert it before; omit to add it at the end
 */
export function insertListItem(list, item, before = null) {
  animateListChange(list, () => {
    if (item.hasAttribute(LEAVING_ATTRIBUTE)) revive(item);
    list.insertBefore(item, before);
  });
}

/**
 * Removes an item: it fades out in place while the others close the gap, and focus inside it
 * moves to the nearest remaining item.
 * @param {HTMLElement} list the `.pz-alist` element
 * @param {HTMLElement} item
 */
export function removeListItem(list, item) {
  if (item.parentElement !== list || !isStaying(item)) return;
  animateListChange(list, () => item.remove());
}

/**
 * Puts the items in the given order of `data-key` values; each glides to its new place. Items
 * whose key is not listed keep their relative order after the listed ones.
 * @param {HTMLElement} list the `.pz-alist` element
 * @param {string[]} keys
 */
export function reorderListItems(list, keys) {
  animateListChange(list, () => {
    const staying = itemsOf(list).filter(isStaying);
    const rank = (/** @type {HTMLElement} */ element) => {
      const index = keys.indexOf(element.getAttribute("data-key") ?? "");
      return index === -1 ? keys.length : index;
    };
    const ordered = [...staying].sort((first, second) => rank(first) - rank(second));
    for (const element of ordered) list.append(element);
  });
}

/**
 * The list itself takes focus when the last item is removed, so it must be focusable from script.
 * @param {HTMLElement} list
 */
export function initAnimatedList(list) {
  if (!list.hasAttribute("tabindex")) list.setAttribute("tabindex", "-1");
}
