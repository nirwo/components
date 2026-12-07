import { init as initCore } from "./core.js";
import { init as initDisplay } from "./display.js";
import { init as initExtensions } from "./extensions.js";
import { init as initForms } from "./forms.js";
import { init as initMotionEntrance } from "./motion-entrance.js";
import { init as initMotionLight } from "./motion-light.js";
import { init as initMotionScroll } from "./motion-scroll.js";
import { init as initMonitoring } from "./monitoring.js";
import { init as initNavigation } from "./navigation.js";
import { init as initOverlays } from "./overlays.js";
import { init as initSections } from "./sections.js";
import { init as initWidgets } from "./widgets.js";

const MOTION_INITIALISERS = [initMotionEntrance, initMotionLight, initMotionScroll];
const GROUP_INITIALISERS = [initCore, initNavigation, initForms, initOverlays, initDisplay, initWidgets, initSections, initMonitoring, initExtensions, ...MOTION_INITIALISERS];

/**
 * Wires up every Prism component inside `root`. Safe to call again after adding markup:
 * elements that are already wired are skipped.
 * @param {ParentNode} [root]
 */
export function init(root = document) {
  for (const initGroup of GROUP_INITIALISERS) initGroup(root);
}

export * from "./core.js";
export * from "./display.js";
export * from "./extensions.js";
export * from "./forms.js";
export * from "./monitoring.js";
export * from "./motion-entrance.js";
export * from "./motion-light.js";
export * from "./motion-scroll.js";
export * from "./navigation.js";
export * from "./overlays.js";
export * from "./sections.js";
export * from "./widgets.js";

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init());
  else init();
}
