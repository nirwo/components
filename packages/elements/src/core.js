// Core group entry: registers every core <pz-*> element. Layout and static elements live here,
// form controls in core-2.js, overlays and data-driven elements in core-3.js.
import { init } from "../../html/src/core.js";

import { PrismElement, define, el } from "./base.js";
import "./core-2.js";
import "./core-3.js";
import { hasRequired } from "./core-util.js";

const DEFAULT_MARQUEE_DURATION = 30;
const DEFAULT_MARQUEE_GAP = 12;
const DEFAULT_BENTO_COLUMNS = 6;
const DEFAULT_BENTO_GAP = 20;
const DEFAULT_BENTO_SPAN = 2;
const DEFAULT_AVATAR_MAX = 4;
const INITIALS_LENGTH = 2;

/** <pz-scope>: gives everything inside it Prism tokens; `hue` recolours, `scheme` forces light or dark. */
class PrismScopeElement extends PrismElement {
  static props = { hue: "number", scheme: "string" };
  // The host is the scope itself (it carries class "pz" and the tokens), so it has to be a box.
  static display = "block";

  render() {
    this.classList.add("pz");
    this.#applyTokens(false);
    return this.slotted();
  }

  update() {
    this.#applyTokens(true);
    return true;
  }

  /** Unset props are only cleared on a later change, so an authored inline style survives the first render. */
  #applyTokens(isClearing) {
    const hue = this.getProp("hue");
    const scheme = this.getProp("scheme");
    if (hue !== undefined && hue !== null) this.style.setProperty("--pz-hue", String(hue));
    else if (isClearing) this.style.removeProperty("--pz-hue");
    if (scheme) this.style.colorScheme = scheme;
    else if (isClearing) this.style.colorScheme = "";
  }
}

/** <pz-surface>: a panel around its children; `tone` is "raised" or "sunken". */
class SurfaceElement extends PrismElement {
  static props = { tone: "string" };
  static className = "pz-surface";

  render() {
    const attributes = { class: this.constructor.className, "data-tone": this.getProp("tone") ?? "raised" };
    return el("div", attributes, this.slotted());
  }
}

/** <pz-spotlight-surface>: a surface lit by a soft light that follows the pointer. */
class SpotlightSurfaceElement extends SurfaceElement {
  static className = "pz-surface pz-spotlight";
  static init = init;
}

/** <pz-button>: a button whose label is its children; listen for the native "click". */
class ButtonElement extends PrismElement {
  static props = { variant: "string", size: "string", type: "string", disabled: "boolean" };

  render() {
    const attributes = {
      type: this.getProp("type") ?? "button",
      class: "pz-btn",
      "data-variant": this.getProp("variant") ?? "primary",
      "data-size": this.getProp("size") ?? "md",
      disabled: Boolean(this.getProp("disabled")),
    };
    return el("button", attributes, this.slotted());
  }

  update(name) {
    const button = this.querySelector(":scope > .pz-btn");
    if (name !== "disabled" || !button) return false;
    button.disabled = Boolean(this.getProp("disabled"));
    return true;
  }
}

/** <pz-badge>: a short status label; `tone` picks the colour. */
class BadgeElement extends PrismElement {
  static props = { tone: "string" };

  render() {
    return el("span", { class: "pz-badge", "data-tone": this.getProp("tone") ?? "neutral" }, this.slotted());
  }
}

/** <pz-spinner>: says that work of unknown length is in progress. */
class SpinnerElement extends PrismElement {
  // isLabelVisible defaults to true, which a boolean attribute cannot express: "false" turns it off.
  static props = { label: "string", isLabelVisible: "string" };

  render() {
    const isLabelVisible = String(this.getProp("isLabelVisible") ?? true) !== "false";
    return el(
      "span",
      { role: "status", class: "pz-spinner" },
      el("span", { class: "pz-spinner__ring", "aria-hidden": "true" }),
      el("span", { class: isLabelVisible ? null : "pz-sr" }, this.getProp("label") ?? "Loading"),
    );
  }
}

/**
 * Copies a node for the marquee's hidden second group. A Prism element that has rendered is
 * copied as its output without the host: a cloned host would render its own output again.
 * @param {Node} node
 * @returns {Node | Node[]}
 */
function copyOf(node) {
  if (node.nodeType !== Node.ELEMENT_NODE) return node.cloneNode(true);
  const children = [...node.childNodes].map(copyOf).flat(Infinity);
  if (node.localName.startsWith("pz-") && node.matches(":defined")) return children;
  const copy = node.cloneNode(false);
  copy.append(...children);
  return copy;
}

/** <pz-marquee>: an endless strip of its (non-interactive) children, shown twice for a seamless loop. */
class MarqueeElement extends PrismElement {
  static props = { duration: "number", gap: "number" };

  render() {
    return el(
      "div",
      { class: "pz-marquee", style: this.#vars() },
      el(
        "div",
        { class: "pz-marquee__track" },
        el("div", { class: "pz-marquee__group" }, this.slotted()),
        el("div", { class: "pz-marquee__group", "aria-hidden": "true" }),
      ),
    );
  }

  /** The copy is made a microtask later: by then every defined child element has rendered itself. */
  rendered() {
    queueMicrotask(() => {
      const copy = this.querySelector(':scope > .pz-marquee > .pz-marquee__track > [aria-hidden="true"]');
      copy?.replaceChildren(...this.slotted().map(copyOf).flat(Infinity));
    });
  }

  /** Applied in place, so the strip does not restart its loop. */
  update() {
    this.querySelector(":scope > .pz-marquee")?.setAttribute("style", this.#vars());
    return true;
  }

  #vars() {
    const duration = this.getProp("duration") ?? DEFAULT_MARQUEE_DURATION;
    const gap = this.getProp("gap") ?? DEFAULT_MARQUEE_GAP;
    return `--pz-duration: ${duration}s; --pz-gap: ${gap}px`;
  }
}

/** <pz-bento>: a grid of unequal <pz-bento-cell> children that stack when the grid gets narrow. */
class BentoElement extends PrismElement {
  static props = { columns: "number", gap: "number" };

  render() {
    const columns = this.getProp("columns") ?? DEFAULT_BENTO_COLUMNS;
    const gap = this.getProp("gap") ?? DEFAULT_BENTO_GAP;
    const grid = el("div", { class: "pz-bento__grid", style: `--pz-cols: ${columns}; --pz-gap: ${gap}px` }, this.slotted());
    return el("div", { class: "pz-bento" }, grid);
  }
}

/** <pz-bento-cell>: one cell of a <pz-bento>; `span` is how many columns it takes. */
class BentoCellElement extends PrismElement {
  static props = { span: "number" };

  render() {
    const span = this.getProp("span") ?? DEFAULT_BENTO_SPAN;
    return el("div", { class: "pz-bento__cell", style: `--pz-span: ${span}` }, this.slotted());
  }
}

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function avatarOf(person, index) {
  const face = person.src ? el("img", { src: person.src, alt: "" }) : el("span", { "aria-hidden": "true" }, initialsOf(person.name));
  return el("li", { title: person.name, style: `--pz-turn: ${index}` }, face, el("span", { class: "pz-sr" }, person.name));
}

/** <pz-avatar-stack>: overlapping faces for a list of people, with a "+N" count past `max`. */
class AvatarStackElement extends PrismElement {
  static props = { label: "string", people: "json", max: "number" };

  render() {
    if (!hasRequired(this, "label")) return [];
    const people = this.getProp("people") ?? [];
    const shown = people.slice(0, this.getProp("max") ?? DEFAULT_AVATAR_MAX);
    const hiddenCount = people.length - shown.length;
    const more = el(
      "li",
      { "data-more": "" },
      el("span", { "aria-hidden": "true" }, `+${hiddenCount}`),
      el("span", { class: "pz-sr" }, `and ${hiddenCount} more`),
    );
    return el("ul", { class: "pz-avatars", "aria-label": this.getProp("label") }, shown.map(avatarOf), hiddenCount > 0 ? more : null);
  }
}

define("pz-scope", PrismScopeElement);
define("pz-surface", SurfaceElement);
define("pz-spotlight-surface", SpotlightSurfaceElement);
define("pz-button", ButtonElement);
define("pz-badge", BadgeElement);
define("pz-spinner", SpinnerElement);
define("pz-marquee", MarqueeElement);
define("pz-bento", BentoElement);
define("pz-bento-cell", BentoCellElement);
define("pz-avatar-stack", AvatarStackElement);
