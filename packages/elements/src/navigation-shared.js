// Helpers shared by the navigation elements.
import { PrismElement } from "./base.js";

const VALUE_PROP = "value";
const VALUE_CHANGE_EVENT = "pz:valuechange";

/**
 * Reports a missing required attribute. Elements render nothing when this returns false.
 * @param {PrismElement} host
 * @param {string} propName camelCase prop name
 */
export function hasRequired(host, propName) {
  const value = host.getProp(propName);
  if (value !== undefined && value !== "") return true;
  const attributeName = propName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  console.error(`Prism: <${host.localName}> needs a "${attributeName}" attribute.`, host);
  return false;
}

/**
 * Base for elements with a `value` that an html setter applies in place (Tabs, Pagination,
 * Stepper). The `value` attribute and property are last-write-wins, and `value` follows the
 * user's choice, so a later re-render keeps what is selected. Subclasses implement `applyValue()`.
 */
export class ValueElement extends PrismElement {
  #isFollowingUser = false;

  constructor() {
    super();
    this.addEventListener(VALUE_CHANGE_EVENT, (event) => {
      // Ignore the same event bubbling up from an element nested in this one's content.
      if (!(event.target instanceof Element) || event.target.parentElement !== this) return;
      this.#isFollowingUser = true;
      this.setProp(VALUE_PROP, event.detail.value);
      this.#isFollowingUser = false;
    });
  }

  attributeChangedCallback(attributeName, before, after) {
    if (attributeName !== VALUE_PROP) {
      super.attributeChangedCallback(attributeName, before, after);
      return;
    }
    if (before === after) return;
    // base.js lets a value set from script shadow the attribute for good; route the attribute
    // through setProp so that whichever was written last is the one in effect.
    this.setProp(VALUE_PROP, this.#parseValue(after));
  }

  update(name) {
    if (name !== VALUE_PROP) return false;
    const root = this.firstElementChild;
    if (!root || this.getProp(VALUE_PROP) === undefined) return false;
    if (!this.#isFollowingUser) this.applyValue(root);
    return true;
  }

  #parseValue(text) {
    if (text === null) return undefined;
    return this.constructor.props[VALUE_PROP] === "number" ? Number(text) : text;
  }
}
