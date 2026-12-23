// Copied from packages/react/src/irisFrom.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { flushSync } from "react-dom";

import { openIris } from "./motion/iris";

/**
 * Applies a change of look, such as a new hue or theme, so that the new page opens as a circle out
 * of the control that asked for it. `update` sets the state; it runs once, a moment later. Without
 * view transitions, or under reduced motion, the change is simply there. HuePicker and SchemeToggle
 * do this by themselves.
 */
export function irisFrom(origin: Element, update: () => void): void {
  openIris(origin, () => flushSync(update));
}
