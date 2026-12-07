// Registers every <pz-*> element. Import a single group file instead to load less.
import "./core.js";
import "./display.js";
import "./extensions.js";
import "./forms.js";
import "./monitoring.js";
import "./motion-entrance.js";
import "./motion-light.js";
import "./motion-scroll.js";
import "./navigation.js";
import "./overlays.js";
import "./sections.js";
import "./widgets.js";

export { PrismElement, contentOf, define, el, svg, uid } from "./base.js";
export * from "../../html/src/index.js";
