import { nextTick } from "vue";

import { openIris } from "./iris";

/**
 * Applies a change of look, such as a new hue or theme, so that the new page opens as a circle out
 * of the control that asked for it. `update` sets the state; it runs once, a moment later. Without
 * view transitions, or under reduced motion, the change is simply there. HuePicker and SchemeToggle
 * do this by themselves.
 */
export function irisFrom(origin: Element, update: () => void): void {
  openIris(origin, async () => {
    update();
    await nextTick();
  });
}
