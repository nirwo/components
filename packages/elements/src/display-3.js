// Display elements: CompareSlider, Timeline, Tag, KeyValueList and CodeBlock.
import { init, setCompareValue } from "../../html/src/display.js";

import { PrismElement, contentOf, define, el, svg } from "./base.js";
import { entriesOf, hasContent, hasRequired, isBlank, reportMissing } from "./display-shared.js";

const COMPARE_MIN = 0;
const COMPARE_MAX = 100;
const DEFAULT_POSITION = 50;
const TIMELINE_CARRIER = "pz-timeline-item";
const KEY_VALUE_CARRIER = "pz-key-value-item";
const CROSS_PATH = "M2.5 2.5l7 7M9.5 2.5l-7 7";

function clampPosition(value) {
  const position = Number.isFinite(value) ? value : DEFAULT_POSITION;
  return Math.min(COMPARE_MAX, Math.max(COMPARE_MIN, position));
}

/**
 * <pz-compare-slider>: two versions of the same thing with a divider to drag or move with the
 * arrow keys. The versions are the slot="before" and slot="after" children.
 */
class CompareSlider extends PrismElement {
  static props = { label: "string", beforeLabel: "string", afterLabel: "string", value: "number", defaultValue: "number" };
  static init = init;

  constructor() {
    super();
    this.addEventListener("pz:valuechange", (event) => {
      if (event.target === this.firstElementChild) this.#reflect(event.detail.value);
    });
  }

  render() {
    if (!hasRequired(this, ["label"])) return [];
    const position = clampPosition(this.value ?? this.defaultValue);
    const beforeLabel = this.beforeLabel ?? "Before";
    const afterLabel = this.afterLabel ?? "After";
    const valueText = `${position}% ${beforeLabel}, ${COMPARE_MAX - position}% ${afterLabel}`;
    const range = { type: "range", class: "pz-compare__range", min: COMPARE_MIN, max: COMPARE_MAX, value: position };
    return el(
      "div",
      { class: "pz-compare", style: `--pz-pos:${position}%` },
      el("div", { class: "pz-compare__after" }, this.slotted("after")),
      el("div", { class: "pz-compare__clip" }, el("div", { class: "pz-compare__before" }, this.slotted("before"))),
      el("span", { class: "pz-compare__tag", "data-side": "before", "aria-hidden": "true" }, beforeLabel),
      el("span", { class: "pz-compare__tag", "data-side": "after", "aria-hidden": "true" }, afterLabel),
      el("span", { class: "pz-compare__divider", "aria-hidden": "true" }, el("span", { class: "pz-compare__handle" })),
      el("input", { ...range, "aria-label": this.label, "aria-valuetext": valueText }),
    );
  }

  update(name) {
    const compare = this.querySelector(":scope > .pz-compare");
    if (name !== "value" || !compare || !Number.isFinite(this.value)) return false;
    setCompareValue(compare, this.value);
    return true;
  }

  /** Keeps `value` current after a drag. A value set from script hides the attribute, so set that too. */
  #reflect(value) {
    this.setAttribute("value", String(value));
    if (this.value !== value) this.value = value;
  }
}

function readTimelineCarrier(carrier) {
  return {
    title: carrier.getAttribute("title"),
    date: carrier.getAttribute("date"),
    dateTime: carrier.getAttribute("date-time"),
    isCurrent: carrier.hasAttribute("is-current"),
    description: contentOf(carrier),
  };
}

function hasDescription(description) {
  return Array.isArray(description) ? hasContent(description) : !isBlank(description);
}

function timelineItem(item, currentLabel) {
  const isCurrent = item.isCurrent === true;
  const badge = isCurrent ? el("span", { class: "pz-badge", "data-tone": "spark" }, currentLabel) : null;
  return el(
    "li",
    { class: "pz-timeline__item", "aria-current": isCurrent ? "true" : null },
    el("span", { class: "pz-timeline__dot", "data-current": isCurrent, "aria-hidden": "true" }),
    el("p", { class: "pz-timeline__when" }, el("time", { datetime: item.dateTime }, item.date), badge),
    el("p", { class: "pz-timeline__title", dir: "auto" }, item.title),
    hasDescription(item.description) ? el("div", { class: "pz-timeline__description" }, item.description) : null,
  );
}

/**
 * <pz-timeline>: dated events in order, joined by a line, with the current one called out.
 * Events are <pz-timeline-item> children (their content is the description) or the `items` JSON prop.
 */
class Timeline extends PrismElement {
  static props = { label: "string", items: "json", currentLabel: "string", emptyMessage: "string" };

  render() {
    if (!hasRequired(this, ["label"])) return [];
    const entries = entriesOf(this, TIMELINE_CARRIER, readTimelineCarrier);
    if (entries.length === 0) return el("p", { class: "pz-hint" }, this.emptyMessage ?? "Nothing has happened yet.");
    const currentLabel = this.currentLabel ?? "Latest";
    return el(
      "ol",
      { class: "pz-timeline", "aria-label": this.label },
      entries.map((item) => timelineItem(item, currentLabel)),
    );
  }
}

function nearestRemoveButton(item, step) {
  for (let sibling = item[step]; sibling; sibling = sibling[step]) {
    const button = sibling.querySelector(".pz-tag__remove");
    if (button) return button;
  }
  return null;
}

/**
 * <pz-tag>: a small chip for something the user has applied. With `removable` it gets a remove
 * button, fires pz:remove and then leaves the page.
 */
class Tag extends PrismElement {
  static props = { label: "string", hasDot: "boolean", removable: "boolean", removeLabel: "string" };
  static init = init;

  constructor() {
    super();
    this.addEventListener("pz:remove", (event) => {
      if (event.target === this.firstElementChild) this.#leave();
    });
  }

  render() {
    const label = this.label || this.slottedText;
    if (!label) {
      reportMissing(this, "label");
      return [];
    }
    return el(
      "span",
      { class: "pz-tag", "data-removable": this.removable },
      this.hasDot ? el("span", { class: "pz-tag__dot", "aria-hidden": "true" }) : null,
      el("span", { class: "pz-tag__label", dir: "auto" }, label),
      this.removable ? this.#removeButton(label) : null,
    );
  }

  #removeButton(label) {
    const cross = svg("svg", { class: "pz-tag__cross", viewBox: "0 0 12 12", "aria-hidden": "true" }, svg("path", { d: CROSS_PATH }));
    const name = `${this.removeLabel ?? "Remove"} ${label}`;
    return el("button", { type: "button", class: "pz-tag__remove", "aria-label": name }, cross);
  }

  /**
   * The html behaviour removes only the inner chip and looks for a neighbour among its siblings,
   * which the host hides from it. So the host (or the li that holds only it) goes too, and focus
   * moves to the next removable tag, as it does in plain HTML.
   */
  #leave() {
    const holder = this.parentElement;
    const item = holder?.matches("li") && holder.childElementCount === 1 ? holder : this;
    const neighbour = nearestRemoveButton(item, "nextElementSibling") ?? nearestRemoveButton(item, "previousElementSibling");
    // Wait until the event has finished, so every pz:remove listener still finds the tag on the page.
    queueMicrotask(() => {
      item.remove();
      neighbour?.focus();
    });
  }
}

function readKeyValueCarrier(carrier) {
  const nodes = contentOf(carrier);
  return { label: carrier.getAttribute("label"), value: hasContent(nodes) ? nodes : null };
}

function keyValueRow(item, emptyValue) {
  const isMissing = isBlank(item.value);
  return el(
    "div",
    { class: "pz-kv__row" },
    el("dt", { class: "pz-kv__label" }, item.label),
    el("dd", { class: "pz-kv__value", "data-missing": isMissing }, isMissing ? emptyValue : item.value),
  );
}

/**
 * <pz-key-value-list>: the details of one record as label and value pairs. Pairs are
 * <pz-key-value-item label="..."> children (their content is the value) or the `items` JSON prop.
 */
class KeyValueList extends PrismElement {
  static props = { label: "string", items: "json", emptyValue: "string" };

  render() {
    const emptyValue = this.emptyValue ?? "Not set";
    const rows = entriesOf(this, KEY_VALUE_CARRIER, readKeyValueCarrier).map((item) => keyValueRow(item, emptyValue));
    return el("div", { class: "pz-kv" }, el("dl", { class: "pz-kv__list", "aria-label": this.label }, rows));
  }
}

/**
 * <pz-code-block>: a snippet to read or copy. The snippet is the `code` prop or the element's
 * text; it is always written as text, never parsed as markup.
 */
class CodeBlock extends PrismElement {
  static props = {
    code: "string",
    filename: "string",
    label: "string",
    copyLabel: "string",
    copiedLabel: "string",
    copyFailedLabel: "string",
  };
  static init = init;

  render() {
    const filename = this.filename || null;
    const copyButton = { type: "button", class: "pz-btn pz-code__copy", "data-variant": "quiet", "data-size": "sm" };
    const pre = { class: "pz-code__pre", role: "region", "aria-label": filename ?? this.label ?? "Code", tabindex: "0", dir: "ltr" };
    return el(
      "div",
      { class: "pz-code", "data-pz-copied-label": this.copiedLabel, "data-pz-copy-failed-label": this.copyFailedLabel },
      el(
        "div",
        { class: "pz-code__head" },
        filename ? el("span", { class: "pz-code__name", dir: "ltr" }, filename) : null,
        el("span", { class: "pz-code__status", role: "status", "data-status": "idle" }),
        el("button", copyButton, this.copyLabel ?? "Copy"),
      ),
      el("pre", pre, el("code", { class: "pz-code__code" }, this.#code())),
    );
  }

  /** Authored text usually starts on the line after the opening tag; that first line break is not code. */
  #code() {
    if (this.code !== undefined) return this.code;
    const text = this.slotted().map((node) => node.textContent).join("");
    return text.replace(/^\r?\n/, "").trimEnd();
  }
}

define("pz-compare-slider", CompareSlider);
define("pz-timeline", Timeline);
define("pz-tag", Tag);
define("pz-key-value-list", KeyValueList);
define("pz-code-block", CodeBlock);
