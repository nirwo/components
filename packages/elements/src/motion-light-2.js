// Motion group, "light" family: what the elements share, plus FlipCard and ConfettiBurst.
import { burst, init, setFlipped } from "../../html/src/motion-light.js";
import { PrismElement, define, el, svg, uid } from "./base.js";

const DEFAULT_COUNT = 28;
const DEFAULT_SPREAD_PX = 120;
/** How far around the anchor bits are painted, in spreads (the same factor as the behaviour). */
const REACH_PER_SPREAD = 2;
const FLIP_ICON_SIZE = 16;
const FLIP_ICON_PATH = "M3 6.5h8.5a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H7M3 6.5l2.5-2.5M3 6.5 5.5 9";
const FLIP_LABELS = { flipLabel: "front", returnLabel: "back" };
const CONFETTI_TRIGGER_ATTRIBUTE = "data-pz-confetti-burst";

/** A prop as a finite number, or the fallback when it is unset or not a number. */
export function numberOr(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Reports a missing required attribute. The authored faces are left as written, never hidden. */
function missing(element, attributeName) {
  console.error(`Prism: <${element.localName}> needs a "${attributeName}" attribute; its content was left as written.`, element);
  return [element.slotted("front"), element.slotted("back")];
}

/** Shared by the elements below: finds the one recipe root the element rendered. */
export class MotionLightElement extends PrismElement {
  static init = init;
  /** Class of the rendered root, e.g. "pz-aurora". */
  static rootClass = "";

  get root() {
    return this.querySelector(`:scope > .${this.constructor.rootClass}`);
  }
}

function createFlipIcon() {
  return svg(
    "svg",
    {
      viewBox: `0 0 ${FLIP_ICON_SIZE} ${FLIP_ICON_SIZE}`,
      width: FLIP_ICON_SIZE,
      height: FLIP_ICON_SIZE,
      "aria-hidden": "true",
      focusable: "false",
    },
    svg("path", {
      d: FLIP_ICON_PATH,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  );
}

/** One face of a FlipCard. The label is the button's first child, a text node. */
function createFlipFace(side, label, content) {
  return el(
    "div",
    { class: "pz-flip__face", "data-side": side },
    el("div", { class: "pz-flip__content" }, content),
    el("button", { type: "button", class: "pz-flip__button" }, label, createFlipIcon()),
  );
}

/** A card with two faces (slot="front" and slot="back") and a real button on each to turn it. */
class PzFlipCard extends MotionLightElement {
  static props = { flipLabel: "string", returnLabel: "string", flipped: "boolean" };
  static rootClass = "pz-flip";

  constructor() {
    super();
    this.addEventListener("pz:flippedchange", (event) => this.#follow(event));
  }

  render() {
    if (!this.flipLabel) return missing(this, "flip-label");
    if (!this.returnLabel) return missing(this, "return-label");
    return el(
      "div",
      { class: "pz-flip", "data-flipped": Boolean(this.flipped) },
      el(
        "div",
        { class: "pz-flip__turn" },
        createFlipFace("front", this.flipLabel, this.slotted("front")),
        createFlipFace("back", this.returnLabel, this.slotted("back")),
      ),
    );
  }

  update(name) {
    const root = this.root;
    if (!root || !this.flipLabel || !this.returnLabel) return false;
    if (name === "flipped") setFlipped(root, Boolean(this.flipped));
    else this.#relabel(root, name);
    return true;
  }

  #relabel(root, name) {
    const selector = `:scope > .pz-flip__turn > [data-side="${FLIP_LABELS[name]}"] > .pz-flip__button`;
    const text = root.querySelector(selector)?.firstChild;
    if (text) text.data = this[name];
  }

  /** Keeps `flipped` true to what a click on the card's own buttons just did. */
  #follow(event) {
    if (event.target === this.root) this.flipped = event.detail.isFlipped;
  }
}

/** A celebratory burst of particles, fired with `burst()` or by a `data-pz-confetti-burst` trigger. */
class PzConfettiBurst extends MotionLightElement {
  static props = { count: "number", spread: "number" };
  static rootClass = "pz-confetti";

  #anchorId = null;

  get #count() {
    return numberOr(this.count, DEFAULT_COUNT);
  }

  get #spread() {
    return numberOr(this.spread, DEFAULT_SPREAD_PX);
  }

  get #reach() {
    return `${Math.max(0, this.#spread) * REACH_PER_SPREAD}px`;
  }

  /** Fires one burst. Does nothing under reduced motion, so announce the success in text as well. */
  burst() {
    const root = this.root;
    if (root) burst(root);
  }

  render() {
    this.#takeId();
    return el("span", {
      class: "pz-confetti",
      id: this.#anchorId,
      "data-pz-count": this.#count,
      "data-pz-spread": this.#spread,
      style: `--pz-confetti-reach:${this.#reach}`,
      "aria-hidden": "true",
    });
  }

  /** Triggers sit outside this element, so the behaviour is pointed at each one's parent. */
  rendered() {
    const selector = `[${CONFETTI_TRIGGER_ATTRIBUTE}="${CSS.escape(this.#anchorId)}"]`;
    for (const trigger of this.ownerDocument.querySelectorAll(selector)) {
      if (trigger.parentNode) init(trigger.parentNode);
    }
  }

  update() {
    const root = this.root;
    if (!root) return false;
    root.setAttribute("data-pz-count", String(this.#count));
    root.setAttribute("data-pz-spread", String(this.#spread));
    root.style.setProperty("--pz-confetti-reach", this.#reach);
    return true;
  }

  /**
   * Triggers look the confetti up by id and expect the `.pz-confetti` element, so an authored id
   * moves from the host to the element it renders. Without one, an id is generated.
   */
  #takeId() {
    const authored = this.getAttribute("id");
    if (authored) {
      this.#anchorId = authored;
      this.removeAttribute("id");
    }
    this.#anchorId ??= uid("pz-confetti");
  }
}

define("pz-flip-card", PzFlipCard);
define("pz-confetti-burst", PzConfettiBurst);
