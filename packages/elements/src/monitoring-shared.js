// Shared by every monitoring element: the base class, the heading, the glyph and data helpers.
import { glyphModel } from "../../html/src/monitoring-2.js";
import { init } from "../../html/src/monitoring.js";
import { el, uid } from "./base.js";
import { NUMBER_PROPS, WidgetElement } from "./widgets-parts.js";

const MIN_HEADING_LEVEL = 2;
const MAX_HEADING_LEVEL = 6;
/** Most monitoring panels title themselves with an h3, as in React. */
export const PANEL_HEADING_LEVEL = 3;

/** Props of every titled monitoring panel. `locale` and `number-format` stand in for React's `format`. */
export const PANEL_PROPS = { title: "string", headingLevel: "number" };
export { NUMBER_PROPS };

function isGiven(value) {
  return value !== undefined && value !== null && value !== "" && !Number.isNaN(value);
}

/**
 * A StatusGlyph's markup, from its React props.
 * @param {{ status: string, label?: string, isLabelShown?: boolean, isPulsing?: boolean }} props
 */
export function glyph(props) {
  const { status, words, isLabelShown, isPulsing } = glyphModel(props);
  return el(
    "span",
    { class: "pz-glyph", "data-status": status, "data-pulse": isPulsing },
    el("span", { class: "pz-glyph__mark", "aria-hidden": "true" }),
    el("span", { class: isLabelShown ? "pz-glyph__label" : "pz-sr" }, words),
  );
}

/** A CSS declaration list from pairs, for the inline custom properties the recipes use. */
export function styleOf(declarations) {
  return Object.entries(declarations)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
}

/**
 * Base for the monitoring elements. Every data prop is applied in place through the matching
 * set* function of the html module, so entrance animations do not replay and a point being read
 * or a node being traced stays as it is. Only `heading-level` re-renders.
 */
export class MonitorElement extends WidgetElement {
  static init = init;
  /** Props that must have a value, or the element reports them and renders nothing. */
  static required = [];

  /** The rendered root, or null when nothing rendered. */
  get root() {
    return this.firstElementChild;
  }

  /** True when every required prop is there; says which are missing otherwise. */
  isReady() {
    return this.hasRequired(this.constructor.required);
  }

  /** A JSON list prop, `[]` when it is missing or not a list. */
  listProp(name) {
    const value = this.getProp(name);
    return Array.isArray(value) ? value : [];
  }

  /** React's `format`: a formatter when locale or number-format is set, otherwise undefined (React's default). */
  formatProp() {
    const isAsked = this.getProp("locale") || this.getProp("numberFormat");
    return isAsked ? this.formatter() : undefined;
  }

  /** The title heading at `heading-level` (2 to 6), with an id from uid(). */
  heading(attributes, text, fallbackLevel = PANEL_HEADING_LEVEL) {
    const asked = Math.round(this.getProp("headingLevel")) || fallbackLevel;
    const level = Math.min(MAX_HEADING_LEVEL, Math.max(MIN_HEADING_LEVEL, asked));
    return el(`h${level}`, { id: uid("pz-monitor-title"), class: "pz-widget__title", ...attributes }, text);
  }

  /** The labelled panel root most monitoring components share. */
  panel(heading, attributes, ...children) {
    return el("div", { role: "group", "aria-labelledby": heading.id, ...attributes }, ...children);
  }

  update(name) {
    if (super.update(name)) return true;
    const isComplete = this.constructor.required.every((required) => isGiven(this.getProp(required)));
    if (name === "headingLevel" || !this.root || !isComplete) return false;
    this.applyInPlace(this.root);
    return true;
  }

  /** Subclasses pass every current prop to their html setter. */
  applyInPlace() {}
}
