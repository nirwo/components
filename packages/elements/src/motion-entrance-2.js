// Motion entrance family, second part: <pz-rotating-words> and <pz-animated-list>.
import {
  animateListChange,
  init,
  insertListItem,
  removeListItem,
  reorderListItems,
  setRotatorPaused,
} from "../../html/src/motion-entrance.js";

import { PrismElement, define, el } from "./base.js";
import { ROOT_PROPS, isElement, numberOf, oneOf, reportMissing, rootAttributes, textOf } from "./motion-entrance-shared.js";

const DEFAULT_PAUSE_LABEL = "Pause rotating text";
const LIST_TAGS = ["ul", "ol"];
const ITEM_CLASS = "pz-alist__item";

/** The first phrase shows, the last one is the one that just left, the rest wait. */
function wordState(position, count) {
  if (position === 0) return "current";
  return position === count - 1 ? "prev" : "idle";
}

/**
 * One slot in a sentence that cycles through phrases. `is-paused` pauses or resumes in place;
 * the element's own text is what shows before this script runs.
 */
class RotatingWords extends PrismElement {
  static props = {
    ...ROOT_PROPS,
    words: "json",
    interval: "number",
    isPaused: "boolean",
    readAs: "string",
    pauseLabel: "string",
    playLabel: "string",
    nextLabel: "string",
  };
  static init = init;

  constructor() {
    super();
    // A press by the visitor is the same state as `isPaused`, so the prop follows it.
    this.addEventListener("pz:pausedchange", (event) => {
      if (event.target.parentElement === this) this.isPaused = event.detail.isPaused;
    });
  }

  #slot(words) {
    const label = textOf(this, "pauseLabel") ?? DEFAULT_PAUSE_LABEL;
    const phrases = words.map((word, position) =>
      el("span", { class: "pz-rotator__word", "data-state": wordState(position, words.length), "aria-hidden": "true" }, word),
    );
    return el("button", { type: "button", class: "pz-rotator__slot", "aria-label": label }, phrases);
  }

  render() {
    const list = this.getProp("words");
    const words = Array.isArray(list) ? list.map(String) : [];
    if (words.length === 0) {
      reportMissing(this, "words");
      return this.slotted();
    }
    const attributes = {
      ...rootAttributes(this, "pz-rotator"),
      "data-pz-interval": numberOf(this, "interval"),
      "data-pz-paused": this.getProp("isPaused") === true,
      "data-pz-pause-label": textOf(this, "pauseLabel"),
      "data-pz-play-label": textOf(this, "playLabel"),
      "data-pz-next-label": textOf(this, "nextLabel"),
    };
    const readable = el("span", { class: "pz-sr" }, textOf(this, "readAs") ?? words.join(", "));
    return el("span", attributes, readable, this.#slot(words));
  }

  update(name) {
    const root = this.querySelector(":scope > .pz-rotator");
    if (name !== "isPaused" || !root) return false;
    setRotatorPaused(root, this.getProp("isPaused") === true);
    return true;
  }
}

/** Makes an authored child a list item: an `li` is used as it is, anything else is wrapped in one. */
function toItem(node, itemClass) {
  const isItem = node.localName === "li";
  const item = isItem ? node : el("li", { "data-key": node.getAttribute("data-key") }, node);
  item.classList.add(ITEM_CLASS, ...(itemClass ?? "").split(/\s+/).filter(Boolean));
  if (!item.hasAttribute("data-key")) console.error("Prism: every <pz-animated-list> child needs a unique data-key.", node);
  return item;
}

/**
 * A list whose items glide to their new places when it changes. Children are the items, each
 * with a `data-key`; change the list through `insertItem`, `removeItem`, `reorder` and `change`.
 */
class AnimatedList extends PrismElement {
  static props = { ...ROOT_PROPS, as: "string", label: "string", itemClass: "string" };
  static init = init;

  /** The rendered `.pz-alist` element. */
  get list() {
    return this.querySelector(":scope > .pz-alist");
  }

  #build(items) {
    const attributes = { ...rootAttributes(this, "pz-alist"), "aria-label": textOf(this, "label"), tabindex: "-1" };
    return el(oneOf(LIST_TAGS, this.getProp("as"), "ul"), attributes, items);
  }

  #itemOf(target) {
    if (typeof target !== "string") return target?.closest?.(`.${ITEM_CLASS}`) ?? null;
    return [...this.list.children].find((item) => item.getAttribute("data-key") === target) ?? null;
  }

  render() {
    return this.#build(this.slotted().filter(isElement).map((node) => toItem(node, this.getProp("itemClass"))));
  }

  /** Never re-renders: that would bring back the authored items and drop the ones added since. */
  update(name) {
    const { list } = this;
    if (!list) return false;
    if (name === "label") {
      list.toggleAttribute("aria-label", false);
      if (textOf(this, "label")) list.setAttribute("aria-label", textOf(this, "label"));
      return true;
    }
    list.replaceWith(this.#build([...list.children].map((item) => toItem(item, this.getProp("itemClass")))));
    init(this);
    return true;
  }

  /** Runs `mutate` (ordinary DOM calls on `list`'s items) and animates the difference. */
  change(mutate) {
    animateListChange(this.list, mutate);
  }

  /** Adds an element as an item, before the given item or key, or at the end. */
  insertItem(node, before = null) {
    insertListItem(this.list, toItem(node, this.getProp("itemClass")), this.#itemOf(before));
  }

  /** Removes an item, given the item, something inside it, or its key. */
  removeItem(target) {
    const item = this.#itemOf(target);
    if (item) removeListItem(this.list, item);
  }

  /** Puts the items in the order of the given keys. */
  reorder(keys) {
    reorderListItems(this.list, keys);
  }
}

define("pz-rotating-words", RotatingWords);
define("pz-animated-list", AnimatedList);
