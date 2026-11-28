// Shared by every widget element: the panel, its title, required-prop checks and number formatting.
import { init as initCore } from "../../html/src/core.js";
import { init, numberFormatOf } from "../../html/src/widgets.js";
import { PrismElement, el, uid } from "./base.js";

const DEFAULT_HEADING_LEVEL = 3;
const MIN_HEADING_LEVEL = 2;
const MAX_HEADING_LEVEL = 6;

/** Props every widget has. */
export const TITLE_PROPS = { title: "string", headingLevel: "number" };
/** Props of the widgets that can be empty. */
export const WIDGET_PROPS = { ...TITLE_PROPS, emptyText: "string" };
/** How numbers are printed: a locale and JSON options for Intl.NumberFormat, in place of React's `format`. */
export const NUMBER_PROPS = { locale: "string", numberFormat: "json" };

/** For widgets that contain a core component (Segmented, PromptBox), which the core module wires. */
export function initWithCore(root) {
  initCore(root);
  init(root);
}

/** @param {string} text */
export function emptyNote(text) {
  return el("p", { class: "pz-widget__empty" }, text);
}

/** The title row with something beside it, usually a badge. */
export function widgetHead(heading, aside) {
  return el("div", { class: "pz-widget__head" }, heading, aside);
}

/** The headline number and the line under it. */
export function figureBlock(figure, note) {
  return el("div", null, el("p", { class: "pz-widget__figure" }, figure), el("p", { class: "pz-widget__note" }, note));
}

const toAttributeName = (propName) => propName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

function isMissing(value) {
  return value === undefined || value === null || value === "" || Number.isNaN(value);
}

/** Base for the widget elements: a raised panel with role="group", named by its title. */
export class WidgetElement extends PrismElement {
  static init = init;

  #isQuiet = false;

  /** Subclasses call this first: true while the element is only mirroring what a behaviour already did. */
  update() {
    return this.#isQuiet;
  }

  /** Writes props or attributes that record a change the behaviour made itself, without applying it again. */
  quietly(change) {
    this.#isQuiet = true;
    try {
      change();
    } finally {
      this.#isQuiet = false;
    }
  }

  /** True when every named prop has a value. Otherwise says which attributes are missing. */
  hasRequired(names) {
    const missing = names.filter((name) => isMissing(this.getProp(name)));
    if (missing.length === 0) return true;
    const attributes = missing.map(toAttributeName).join(", ");
    console.error(`Prism: <${this.localName}> needs these attributes: ${attributes}.`, this);
    return false;
  }

  /** The title heading, at the level asked for with heading-level (2 to 6, default 3). */
  titleHeading(attributes) {
    const asked = Math.round(this.getProp("headingLevel")) || DEFAULT_HEADING_LEVEL;
    const level = Math.min(MAX_HEADING_LEVEL, Math.max(MIN_HEADING_LEVEL, asked));
    const id = uid("pz-widget-title");
    return el(`h${level}`, { id, class: "pz-widget__title", ...attributes }, this.getProp("title"));
  }

  /** The widget panel. `heading` is the element from titleHeading(); place it among the children too. */
  surface(heading, attributes, ...children) {
    const panel = { class: "pz-surface pz-widget", "data-tone": "raised", role: "group", "aria-labelledby": heading.id };
    return el("div", { ...panel, ...attributes }, ...children);
  }

  /** The text shown when there is nothing to list: empty-text, or the widget's own default. */
  emptyLabel(fallback) {
    return this.getProp("emptyText") ?? fallback;
  }

  /** The data attributes the html behaviours read to format numbers. */
  formatAttributes() {
    const options = this.getProp("numberFormat");
    return {
      "data-pz-locale": this.getProp("locale") || null,
      "data-pz-number-format": options ? JSON.stringify(options) : null,
    };
  }

  /** @returns {(value: number) => string} */
  formatter() {
    return numberFormatOf(el("span", this.formatAttributes()));
  }
}
