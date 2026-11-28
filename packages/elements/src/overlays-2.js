// Overlays group, part 2: the elements without open/close behaviour, and helpers shared with overlays.js.
import { init, setProgress } from "../../html/src/overlays.js";
import { createIcon } from "../../html/src/overlays-3.js";
import { PrismElement, define, el, svg } from "./base.js";

const BARE_NUMBER = /^\d+(\.\d+)?$/;

const SKELETON_VARIANTS = ["text", "block", "circle"];
const DEFAULT_SKELETON_VARIANT = "text";
const DEFAULT_LINES = 1;

const RING_VIEW_BOX = 100;
const RING_CENTRE = RING_VIEW_BOX / 2;
const RING_STROKE = 10;
const RING_RADIUS = RING_CENTRE - RING_STROKE / 2;
/** Must match RING_PATH_LENGTH in the html module: the arc is a plain percentage. */
const RING_PATH_LENGTH = 100;
const DEFAULT_RING_MAX = 100;
const DEFAULT_RING_SIZE_PX = 96;
/** Props that setProgress() applies in place. */
const RING_STATE_PROPS = ["value", "max", "format"];

const HEADING_LEVELS = [2, 3, 4];
const DEFAULT_HEADING_LEVEL = 3;

const DEFAULT_JOIN_LABEL = "plus";

export const DEFAULT_BUTTON_VARIANT = "quiet";
export const DEFAULT_BUTTON_SIZE = "md";
const DEFAULT_COPY_LABEL = "Copy";

/**
 * Reports a required attribute that is missing. Returns what render() should return: nothing.
 * @param {Element} element
 * @param {string} attributeName
 */
export function missing(element, attributeName) {
  console.error(`Prism: <${element.localName}> needs a "${attributeName}" attribute.`, element);
  return [];
}

/** Any CSS length; a bare number is pixels, as in React. */
function setLength(node, property, value) {
  if (value === undefined || value === null || value === "") return;
  const text = String(value);
  node.style.setProperty(property, BARE_NUMBER.test(text) ? `${text}px` : text);
}

/** Placeholder in the shape of content that is loading. Put aria-busy="true" on the parent while it shows. */
class PzSkeleton extends PrismElement {
  static props = { variant: "string", lines: "number", width: "string", height: "string" };

  render() {
    const variant = SKELETON_VARIANTS.includes(this.variant) ? this.variant : DEFAULT_SKELETON_VARIANT;
    const lines = Number.isFinite(this.lines) ? Math.max(DEFAULT_LINES, Math.floor(this.lines)) : DEFAULT_LINES;
    const boneCount = variant === "text" ? lines : 1;
    const bones = Array.from({ length: boneCount }, () => el("span", { class: "pz-skel__bone" }));
    const skeleton = el("span", { class: "pz-skel", "data-variant": variant, "aria-hidden": "true" }, bones);
    setLength(skeleton, "--pz-skel-w", this.width);
    setLength(skeleton, "--pz-skel-h", this.height);
    return skeleton;
  }
}

/** Circular progress for work with a known amount, such as an upload or an export. */
class PzProgressRing extends PrismElement {
  // `format` is a function, so it can only be set as a property; an attribute value is ignored.
  static props = { label: "string", value: "number", max: "number", size: "number", format: "string" };

  #ring = null;

  render() {
    this.#ring = null;
    if (!this.label) return missing(this, "label");
    if (!Number.isFinite(this.value)) return missing(this, "value");
    const circle = { cx: RING_CENTRE, cy: RING_CENTRE, r: RING_RADIUS, pathLength: RING_PATH_LENGTH };
    const viewBox = `0 0 ${RING_VIEW_BOX} ${RING_VIEW_BOX}`;
    this.#ring = el(
      "div",
      { role: "progressbar", "aria-label": this.label, "aria-valuemin": "0", class: "pz-ring" },
      svg(
        "svg",
        { class: "pz-ring__svg", viewBox, "aria-hidden": "true", focusable: "false" },
        svg("circle", { class: "pz-ring__track", ...circle }),
        svg("circle", { class: "pz-ring__fill", ...circle }),
      ),
      el("span", { class: "pz-ring__value", "aria-hidden": "true" }),
    );
    const size = Number.isFinite(this.size) ? this.size : DEFAULT_RING_SIZE_PX;
    this.#ring.style.setProperty("--pz-size", `${size}px`);
    this.#applyProgress();
    return this.#ring;
  }

  update(name) {
    if (!RING_STATE_PROPS.includes(name) || !this.#ring || !Number.isFinite(this.value)) return false;
    this.#applyProgress();
    return true;
  }

  /** setProgress() owns the clamping, the arc, the centre text and the aria values. */
  #applyProgress() {
    const max = Number.isFinite(this.max) ? this.max : DEFAULT_RING_MAX;
    const format = typeof this.format === "function" ? this.format : undefined;
    setProgress(this.#ring, this.value, { max, format });
  }
}

/** Fills a view that has no content yet and points at the one thing to do about it. */
class PzEmptyState extends PrismElement {
  static props = { title: "string", headingLevel: "number" };

  render() {
    if (!this.title) return missing(this, "title");
    const level = HEADING_LEVELS.includes(this.headingLevel) ? this.headingLevel : DEFAULT_HEADING_LEVEL;
    return el(
      "div",
      { class: "pz-empty" },
      this.hasSlotted("illustration") &&
        el("div", { class: "pz-empty__art", "aria-hidden": "true" }, this.slotted("illustration")),
      el(`h${level}`, { class: "pz-empty__title", dir: "auto" }, this.title),
      this.hasSlotted() && el("p", { class: "pz-empty__copy" }, this.slotted()),
      this.hasSlotted("action") && el("div", { class: "pz-empty__action" }, this.slotted("action")),
    );
  }
}

/** Key cap for a keyboard shortcut. Pass `keys` for a combination; it reads as "Ctrl plus K". */
class PzKbd extends PrismElement {
  static props = { keys: "json", joinLabel: "string" };

  render() {
    const keys = this.keys;
    if (!Array.isArray(keys) || keys.length === 0) return el("kbd", { class: "pz-kbd" }, this.slotted());
    const joinLabel = this.joinLabel ?? DEFAULT_JOIN_LABEL;
    const join = () => [
      el("span", { class: "pz-kbd-combo__join", "aria-hidden": "true" }, "+"),
      el("span", { class: "pz-sr" }, ` ${joinLabel} `),
    ];
    return el(
      "kbd",
      { class: "pz-kbd-combo" },
      keys.map((key, index) => [index > 0 && join(), el("kbd", { class: "pz-kbd" }, String(key))]),
    );
  }
}

/** Copies a string to the clipboard and confirms it in the label and to screen readers. */
class PzCopyButton extends PrismElement {
  static props = {
    value: "string",
    label: "string",
    copiedLabel: "string",
    failedLabel: "string",
    variant: "string",
    size: "string",
  };
  static init = init;

  render() {
    if (this.value === undefined || this.value === null) return missing(this, "value");
    const button = { type: "button", class: "pz-btn", "data-variant": this.variant ?? DEFAULT_BUTTON_VARIANT };
    return el(
      "span",
      {
        class: "pz-copy",
        "data-state": "idle",
        "data-pz-value": this.value,
        "data-pz-copied-label": this.copiedLabel,
        "data-pz-failed-label": this.failedLabel,
      },
      el(
        "button",
        { ...button, "data-size": this.size ?? DEFAULT_BUTTON_SIZE },
        createIcon("copy", "pz-copy__icon"),
        this.label ?? DEFAULT_COPY_LABEL,
      ),
      el("span", { class: "pz-sr", role: "status" }),
    );
  }

  /** The behaviour reads the value at click time, so a new value needs no re-render. */
  update(name) {
    const wrapper = this.querySelector(":scope > .pz-copy");
    if (name !== "value" || !wrapper || typeof this.value !== "string") return false;
    wrapper.dataset.pzValue = this.value;
    return true;
  }
}

define("pz-skeleton", PzSkeleton);
define("pz-progress-ring", PzProgressRing);
define("pz-empty-state", PzEmptyState);
define("pz-kbd", PzKbd);
define("pz-copy-button", PzCopyButton);
