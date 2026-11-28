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

/** True when the key was already used, or belongs to a widget inside a slide that uses it. */
function isKeySpokenFor(event: KeyboardEvent): boolean {
  const widget = (event.target as HTMLElement).closest(KEY_USERS);
  return event.defaultPrevented || (widget !== null && (event.currentTarget as HTMLElement).contains(widget));
}

/**
 * Where an arrow, Home or End key should lead a carousel that is at `index` and can go as far
 * as `last`, or null when the key is not one of the carousel's. Call it from a `keydown`
 * listener on the carousel itself: `event.currentTarget` is read for the direction of text.
 */
export function carouselKeyTarget(event: KeyboardEvent, index: number, last: number): number | null {
  if (isKeySpokenFor(event)) return null;
  const isRtl = getComputedStyle(event.currentTarget as HTMLElement).direction === "rtl";
  const forward = isRtl ? "ArrowLeft" : "ArrowRight";
  const backward = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === forward) return Math.min(last, index + 1);
  if (event.key === backward) return Math.max(0, index - 1);
  if (event.key === "Home") return 0;
  if (event.key === "End") return last;
  return null;
}
