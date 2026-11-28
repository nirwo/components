// Entry for the motion entrance family: <pz-reveal>, <pz-split-text> and <pz-odometer> here,
// <pz-rotating-words> and <pz-animated-list> through the import below.
import { init, setOdometerValue, splitText } from "../../html/src/motion-entrance.js";

import { PrismElement, define, el } from "./base.js";
import "./motion-entrance-2.js";
import { ROOT_PROPS, isOn, numberOf, oneOf, reportMissing, rootAttributes } from "./motion-entrance-shared.js";

const REVEAL_TAGS = ["div", "section", "article", "aside", "header", "footer", "main", "nav", "ul", "ol", "li", "p", "span", "figure"];
const REVEAL_VARIANTS = ["rise", "fade", "blur", "scale"];
const SPLIT_TAGS = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "div"];
const SPLIT_MODES = ["word", "char", "line"];
/** Props that `splitText` from the html build applies to the headline in place. */
const SPLIT_IN_PLACE = ["text", "by", "stagger", "delay"];

/** `stagger` is a flag or a gap: absent or "false" is off, a number is the gap in milliseconds. */
function readStagger(value) {
  const isStaggered = value !== undefined && value !== null && value !== false && value !== "false";
  const isGap = typeof value === "number" || (typeof value === "string" && value.trim() !== "");
  const gap = isGap ? Number(value) : Number.NaN;
  return { isStaggered, gap: isStaggered && Number.isFinite(gap) ? gap : null };
}

/**
 * Content that enters as it scrolls into view. Wraps its children in the element named by `as`;
 * with `stagger` each direct child arrives in turn.
 */
class Reveal extends PrismElement {
  static props = { ...ROOT_PROPS, as: "string", variant: "string", stagger: "string", delay: "number", once: "string" };
  static init = init;

  render() {
    const { isStaggered, gap } = readStagger(this.getProp("stagger"));
    const attributes = {
      ...rootAttributes(this, "pz-reveal"),
      "data-variant": oneOf(REVEAL_VARIANTS, this.getProp("variant"), "rise"),
      "data-stagger": isStaggered,
      "data-pz-stagger": gap,
      "data-pz-delay": numberOf(this, "delay") || null,
      "data-pz-once": isOn(this, "once") ? null : "false",
    };
    return el(oneOf(REVEAL_TAGS, this.getProp("as"), "div"), attributes, this.slotted());
  }
}

/**
 * A headline whose words, characters or lines land one after another. The text is the `text`
 * prop or, so it shows before this script runs, the element's own text.
 */
class SplitText extends PrismElement {
  static props = {
    ...ROOT_PROPS,
    text: "string",
    as: "string",
    by: "string",
    stagger: "number",
    delay: "number",
    once: "string",
  };
  static init = init;

  get #text() {
    return String(this.getProp("text") ?? this.slottedText).trim();
  }

  get #by() {
    return oneOf(SPLIT_MODES, this.getProp("by"), "word");
  }

  render() {
    if (this.#text === "") {
      reportMissing(this, "text");
      return this.slotted();
    }
    // The short form of the recipe: the html build splits it into the readable and the animated copy.
    const attributes = {
      ...rootAttributes(this, "pz-split"),
      "data-pz-by": this.#by,
      "data-pz-stagger": numberOf(this, "stagger"),
      "data-pz-delay": numberOf(this, "delay") || null,
      "data-pz-once": isOn(this, "once") ? null : "false",
    };
    return el(oneOf(SPLIT_TAGS, this.getProp("as"), "h2"), attributes, this.#text);
  }

  update(name) {
    const root = this.querySelector(":scope > .pz-split");
    const isCleared = (name === "stagger" || name === "delay") && numberOf(this, name) === null;
    if (!root || !SPLIT_IN_PLACE.includes(name) || isCleared || this.#text === "") return false;
    // Kept true to the mode on show, for a copy of this markup that the html build wires afresh.
    root.setAttribute("data-pz-by", this.#by);
    splitText(root, {
      by: this.#by,
      text: this.#text,
      stagger: numberOf(this, "stagger") ?? undefined,
      delay: numberOf(this, "delay") ?? undefined,
    });
    return true;
  }
}

/**
 * A number whose digits roll to their new value. Changing `value` rolls the wheels in place;
 * the element's own text is what shows before this script runs.
 */
class Odometer extends PrismElement {
  static props = { ...ROOT_PROPS, value: "number", format: "json", locale: "string", announce: "string" };
  static init = init;

  render() {
    const value = numberOf(this, "value");
    if (value === null) {
      reportMissing(this, "value");
      return this.slotted();
    }
    const format = this.getProp("format");
    const attributes = {
      ...rootAttributes(this, "pz-odometer"),
      "data-pz-value": value,
      "data-pz-format": format ? JSON.stringify(format) : null,
      "data-pz-locale": this.getProp("locale"),
      "data-pz-announce": this.getProp("announce") === "polite" ? "polite" : null,
    };
    // The short form of the recipe: the html build replaces the plain number with the wheels.
    return el("span", attributes, this.slottedText || String(value));
  }

  update(name) {
    const root = this.querySelector(":scope > .pz-odometer");
    const value = numberOf(this, "value");
    if (name !== "value" || !root || value === null) return false;
    setOdometerValue(root, value);
    return true;
  }
}

define("pz-reveal", Reveal);
define("pz-split-text", SplitText);
define("pz-odometer", Odometer);
