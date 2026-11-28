// <pz-pagination>, <pz-stepper>, <pz-menu>, <pz-tooltip>.
import { init, setPage, setStep } from "../../html/src/navigation.js";

import { PrismElement, define, el, uid } from "./base.js";
import { ValueElement, hasRequired } from "./navigation-shared.js";

const FIRST_PAGE = 1;
const DEFAULT_PAGINATION_LABEL = "Pagination";
const DEFAULT_TOOLTIP_SIDE = "top";
const DESCRIBED_BY = "aria-describedby";
const FOCUSABLE_SELECTOR = "button, a[href], input, select, textarea, summary, [tabindex]";

function stepButton(text) {
  const attributes = { type: "button", class: "pz-btn", "data-variant": "quiet", "data-size": "sm", "aria-disabled": "false" };
  return el("button", attributes, text);
}

/** Moves through a long list one page at a time, or jumps to a page. */
class PrismPagination extends ValueElement {
  static props = { count: "number", value: "number", defaultValue: "number", siblingCount: "number", label: "string" };
  static init = init;

  /** Renders the smallest valid list (the last page carries the count); setPage draws the rest. */
  render() {
    const count = this.count;
    if (!(count >= FIRST_PAGE)) return [];
    const lastPage = el("button", { type: "button", class: "pz-pagination__page", "aria-label": `Page ${count}` }, String(count));
    return el(
      "nav",
      { "aria-label": this.label ?? DEFAULT_PAGINATION_LABEL, class: "pz-pagination", "data-pz-siblings": this.siblingCount },
      stepButton("Previous"),
      el("ol", { class: "pz-pagination__list" }, el("li", null, lastPage)),
      stepButton("Next"),
    );
  }

  rendered() {
    const root = this.firstElementChild;
    if (root) setPage(root, this.value ?? this.defaultValue ?? FIRST_PAGE);
  }

  applyValue(root) {
    setPage(root, this.value);
  }
}

function stepItem(step, isSelectable) {
  const body = [
    el("span", { class: "pz-stepper__marker", "aria-hidden": "true" }),
    el(
      "span",
      { class: "pz-stepper__text" },
      el("span", { class: "pz-stepper__label" }, step.label),
      el("span", { class: "pz-sr" }),
      step.description && el("span", { class: "pz-stepper__detail" }, step.description),
    ),
  ];
  const frame = isSelectable
    ? el("button", { type: "button", class: "pz-stepper__item" }, body)
    : el("div", { class: "pz-stepper__item" }, body);
  return el(
    "li",
    { class: "pz-stepper__step", "data-pz-value": step.id },
    frame,
    el("span", { class: "pz-stepper__line", "aria-hidden": "true" }),
  );
}

/** Shows progress through a short, ordered flow: what is done, where you are, and what is left. */
class PrismStepper extends ValueElement {
  static props = { label: "string", steps: "json", value: "string", isSelectable: "boolean" };
  static init = init;

  /** Renders the steps unpainted; setStep fills in each status, marker and hidden status text. */
  render() {
    if (!hasRequired(this, "label")) return [];
    const steps = (this.steps ?? []).map((step) => stepItem(step, this.isSelectable));
    return el(
      "div",
      { role: "group", "aria-label": this.label, class: "pz-stepper" },
      el("ol", { class: "pz-stepper__list" }, steps),
    );
  }

  rendered() {
    const root = this.firstElementChild;
    if (root) setStep(root, this.value);
  }

  applyValue(root) {
    setStep(root, this.value);
  }
}

function menuItem(item) {
  const attributes = {
    type: "button",
    role: "menuitem",
    tabindex: "-1",
    class: "pz-menu__item",
    "data-pz-value": item.id,
    "aria-disabled": item.isDisabled ? "true" : null,
    "data-danger": Boolean(item.isDanger),
  };
  return el("button", attributes, item.label);
}

/** A button that opens a short list of actions. */
class PrismMenu extends PrismElement {
  static props = { label: "string", items: "json" };
  static init = init;

  render() {
    if (!hasRequired(this, "label")) return [];
    const triggerId = uid("pz-menu-trigger");
    const listId = uid("pz-menu-list");
    const list = el(
      "div",
      { id: listId, popover: "auto", role: "menu", "aria-labelledby": triggerId, class: "pz-menu__list" },
      (this.getProp("items") ?? []).map(menuItem),
    );
    return el("div", { class: "pz-menu" }, this.#trigger(triggerId, listId), list);
  }

  #trigger(triggerId, listId) {
    const attributes = {
      type: "button",
      class: "pz-btn",
      "data-variant": "quiet",
      "data-size": "md",
      id: triggerId,
      popovertarget: listId,
      "aria-haspopup": "menu",
      "aria-expanded": "false",
      "aria-controls": listId,
    };
    return el("button", attributes, this.label, el("span", { class: "pz-menu__chevron", "aria-hidden": "true" }));
  }
}

/** A short description that appears when the control it wraps is hovered or focused. */
class PrismTooltip extends PrismElement {
  static props = { content: "string", side: "string" };
  static init = init;

  #bubbleId = uid("pz-tip");
  #childWatcher = null;

  render() {
    // Without text there is nothing to show, but the wrapped control must stay on the page.
    if (!hasRequired(this, "content")) return this.slotted();
    const bubble = el(
      "span",
      { id: this.#bubbleId, role: "tooltip", class: "pz-tip__bubble", "data-side": this.side ?? DEFAULT_TOOLTIP_SIDE, dir: "auto" },
      this.content,
    );
    return el("span", { class: "pz-tip" }, this.slotted(), bubble);
  }

  rendered() {
    if (!this.content) return;
    const child = this.slotted().find((node) => node.nodeType === Node.ELEMENT_NODE);
    if (!child) return;
    // A wrapped custom element such as <pz-button> renders its control after this element does.
    if (!child.localName.includes("-")) {
      this.#describe(child);
      return;
    }
    queueMicrotask(() => this.#describe(child));
    // The wrapped element replaces its control whenever it re-renders; describe the new one too.
    this.#childWatcher?.disconnect();
    this.#childWatcher = new MutationObserver(() => this.#describe(child));
    this.#childWatcher.observe(child, { childList: true });
  }

  /** Points the control at the bubble, keeping any description it already had. */
  #describe(child) {
    const control = child.matches(FOCUSABLE_SELECTOR) ? child : child.querySelector(FOCUSABLE_SELECTOR) ?? child;
    const ids = (control.getAttribute(DESCRIBED_BY) ?? "").split(/\s+/).filter(Boolean);
    if (ids.includes(this.#bubbleId)) return;
    control.setAttribute(DESCRIBED_BY, [...ids, this.#bubbleId].join(" "));
  }
}

define("pz-pagination", PrismPagination);
define("pz-stepper", PrismStepper);
define("pz-menu", PrismMenu);
define("pz-tooltip", PrismTooltip);
