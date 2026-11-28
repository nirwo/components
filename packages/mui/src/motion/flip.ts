// Copied from packages/react/src/motion/flip.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
/** Helpers for FLIP list motion: measure, invert, play. Call them from layout effects only. */

export type Box = { x: number; y: number; width: number; height: number };

const ENTER_OFFSET_PX = 12;
const ENTER_SCALE = "0.96";
const HELD_PROPERTIES = ["transition", "translate", "opacity", "scale"];
const PINNED_PROPERTIES = ["position", "left", "top", "width", "height"];
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Layout position inside the offset parent. Unaffected by any transform in flight. */
export function readBox(element: HTMLElement): Box {
  return { x: element.offsetLeft, y: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight };
}

/** How far a transition in flight has the element displaced right now. */
function readTranslate(element: HTMLElement): { x: number; y: number } {
  const [x = 0, y = 0] = getComputedStyle(element).translate.split(" ").map(Number.parseFloat);
  return { x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 };
}

/** Puts the element back where it was drawn, with transitions off, ready to be released. */
export function holdAt(element: HTMLElement, from: Box, to: Box): boolean {
  if (from.x === to.x && from.y === to.y) return false;
  const drift = readTranslate(element);
  element.style.transition = "none";
  element.style.translate = `${from.x - to.x + drift.x}px ${from.y - to.y + drift.y}px`;
  return true;
}

/** Starting pose for an item that was not in the list before. */
export function holdForEnter(element: HTMLElement): void {
  element.style.transition = "none";
  element.style.translate = `0 ${ENTER_OFFSET_PX}px`;
  element.style.opacity = "0";
  element.style.scale = ENTER_SCALE;
}

/** Lets held elements go: the stylesheet's transitions carry them to their real place. */
export function release(container: HTMLElement, held: ReadonlyArray<HTMLElement>): void {
  if (held.length === 0) return;
  container.getBoundingClientRect();
  for (const element of held) {
    for (const property of HELD_PROPERTIES) element.style.removeProperty(property);
  }
}

/** Lifts a leaving element out of the flow, exactly where it was, so the rest can close the gap. */
export function pin(element: HTMLElement, box: Box | undefined): void {
  if (!box || element.dataset.pinned !== undefined) return;
  element.dataset.pinned = "";
  element.style.position = "absolute";
  element.style.left = `${box.x}px`;
  element.style.top = `${box.y}px`;
  element.style.width = `${box.width}px`;
  element.style.height = `${box.height}px`;
}

export function unpin(element: HTMLElement): void {
  if (element.dataset.pinned === undefined) return;
  delete element.dataset.pinned;
  for (const property of PINNED_PROPERTIES) element.style.removeProperty(property);
}

/** Moves keyboard focus off a leaving element to its nearest remaining neighbour, else the container. */
export function handOffFocus(leaving: HTMLElement, container: HTMLElement): void {
  if (!leaving.contains(document.activeElement)) return;
  const isStaying = (node: Element | null): node is HTMLElement =>
    node instanceof HTMLElement && node.dataset.leaving === undefined;
  let after = leaving.nextElementSibling;
  while (after && !isStaying(after)) after = after.nextElementSibling;
  let before = leaving.previousElementSibling;
  while (before && !isStaying(before)) before = before.previousElementSibling;
  const neighbour = after ?? before;
  const target = neighbour?.querySelector<HTMLElement>(FOCUSABLE) ?? container;
  target.focus({ preventScroll: true });
}
