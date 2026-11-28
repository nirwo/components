// Shared base for every <pz-*> element. Elements render into the light DOM so the one Prism
// stylesheet applies, and reuse the behaviours from @prism/html instead of reimplementing them.

import { rememberFocus, restoreFocus } from "./dom.js";

export { contentOf, el, safeUrl, svg, uid } from "./dom.js";

const JSON_SCRIPT_SELECTOR = ':scope > script[type="application/json"][data-prop]';
const DEFAULT_SLOT = "";
const NATIVE_TOOLTIP_ATTRIBUTE = "title";
const RENDERED_ATTRIBUTE = "data-pz-rendered";

function toAttributeName(propName) {
  return propName.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function parseJson(element, attributeName, text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    console.error(`Prism: "${attributeName}" on <${element.localName}> is not valid JSON.`, element, error);
    return undefined;
  }
}

function readAttribute(element, propName, type) {
  const attributeName = toAttributeName(propName);
  if (type === "boolean") return element.hasAttribute(attributeName);
  const text = element.getAttribute(attributeName);
  if (text === null) return undefined;
  if (type === "number") return Number(text);
  if (type === "json") return parseJson(element, attributeName, text);
  return text;
}

/**
 * Base class. A subclass declares `static props`, implements `render()` and usually sets
 * `static init` to the matching group initialiser from @prism/html.
 */
export class PrismElement extends HTMLElement {
  /** @type {Record<string, "string" | "number" | "boolean" | "json">} */
  static props = {};
  /** Wires behaviour after each render, e.g. `static init = initNavigation`. */
  static init = null;
  /** CSS display of the host. "contents" makes the host invisible to layout. */
  static display = "contents";

  #isRendered = false;
  #isRenderQueued = false;
  #isRenderPending = false;
  #isWaitingForParser = false;
  #isCopy = false;
  #values = new Map();
  #slots = new Map();

  connectedCallback() {
    if (this.#isRendered) this.#reconnect();
    else if (document.readyState === "loading") this.#renderAfterParsing();
    else this.#firstRender();
  }

  #firstRender() {
    if (this.hasAttribute(RENDERED_ATTRIBUTE)) {
      this.#adoptRenderedMarkup();
      return;
    }
    this.#adoptEarlyProperties();
    this.#captureChildren();
    this.#renderNow();
  }

  /**
   * While the page is still being parsed, an element defined by an earlier script connects
   * before its children exist. Rendering then would lose them, so wait for the parser.
   */
  #renderAfterParsing() {
    if (this.#isWaitingForParser) return;
    this.#isWaitingForParser = true;
    const render = () => {
      this.#isWaitingForParser = false;
      if (this.isConnected && !this.#isRendered) this.#firstRender();
    };
    document.addEventListener("DOMContentLoaded", render, { once: true });
  }

  /** Back in the page after being removed or moved. Subclasses may add `reconnected()`. */
  #reconnect() {
    if (this.#isRenderPending) this.#renderNow();
    this.reconnected?.();
  }

  attributeChangedCallback(attributeName, before, after) {
    if (before === after) return;
    const propName = Object.keys(this.constructor.props).find((name) => toAttributeName(name) === attributeName);
    if (!propName) return;
    if (attributeName === NATIVE_TOOLTIP_ATTRIBUTE) {
      this.#absorbTitle(after);
      return;
    }
    // Latest write wins: an attribute change replaces a value set earlier from script.
    this.#values.delete(propName);
    this.#changed(propName);
  }

  /** Reads a prop: a value set from script wins, otherwise the attribute is parsed by type. */
  getProp(name) {
    if (this.#values.has(name)) return this.#values.get(name);
    return readAttribute(this, name, this.constructor.props[name]);
  }

  setProp(name, value) {
    this.#values.set(name, value);
    this.#changed(name);
  }

  /** Nodes the author placed in the element: `slotted()` for the rest, `slotted("name")` for slot="name". */
  slotted(name = DEFAULT_SLOT) {
    return this.#slots.get(name) ?? [];
  }

  hasSlotted(name = DEFAULT_SLOT) {
    return this.slotted(name).some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim() !== "");
  }

  /** Authored child elements with the given tag name, used as data carriers (e.g. <pz-tab>). */
  carriers(tagName) {
    return this.slotted().filter((node) => node.localName === tagName);
  }

  /** Same as `carriers`. Unavailable on elements that declare a prop named `items`; use `carriers` there. */
  items(tagName) {
    return this.carriers(tagName);
  }

  /** Text of the default slot, trimmed. For elements whose content is a plain label. */
  get slottedText() {
    return this.slotted().map((node) => node.textContent).join("").trim();
  }

  /** Subclasses return the component's DOM: a node or an array of nodes. */
  render() {
    return [];
  }

  /**
   * Called when a prop changes after the first render. Return true when the change was applied
   * in place (for example through a setter from @prism/html); otherwise the element re-renders.
   */
  update() {
    return false;
  }

  /** Re-renders on the next microtask; several changes in one tick cause one render. */
  requestRender() {
    if (this.#isRenderQueued) return;
    this.#isRenderQueued = true;
    queueMicrotask(() => {
      this.#isRenderQueued = false;
      if (this.isConnected) this.#renderNow();
      else this.#isRenderPending = true;
    });
  }

  /** A `title` prop must not stay on the host as an attribute, or the browser shows it as a hover tooltip. */
  #absorbTitle(text) {
    if (text === null) return;
    this.#values.set(NATIVE_TOOLTIP_ATTRIBUTE, text);
    this.removeAttribute(NATIVE_TOOLTIP_ATTRIBUTE);
    this.#changed(NATIVE_TOOLTIP_ATTRIBUTE);
  }

  /**
   * A copy of an already rendered element (cloneNode, or markup saved from a live page) holds
   * finished markup, not authored children. Wire it as it is instead of rendering it twice.
   */
  #adoptRenderedMarkup() {
    this.#isRendered = true;
    this.#isCopy = true;
    this.constructor.init?.(this);
    this.rendered?.();
  }

  #changed(name) {
    if (!this.#isRendered) return;
    if (!this.update(name)) this.requestRender();
  }

  /** A property assigned before the element was upgraded shadows the accessor; move it into place. */
  #adoptEarlyProperties() {
    for (const name of Object.keys(this.constructor.props)) {
      if (!Object.prototype.hasOwnProperty.call(this, name)) continue;
      const value = this[name];
      delete this[name];
      this.#values.set(name, value);
    }
  }

  #captureChildren() {
    for (const script of this.querySelectorAll(JSON_SCRIPT_SELECTOR)) {
      const value = parseJson(this, script.dataset.prop, script.textContent);
      if (value !== undefined) this.#values.set(script.dataset.prop, value);
      script.remove();
    }
    for (const node of [...this.childNodes]) {
      const name = node.nodeType === Node.ELEMENT_NODE ? node.getAttribute("slot") ?? DEFAULT_SLOT : DEFAULT_SLOT;
      this.#slots.set(name, [...(this.#slots.get(name) ?? []), node]);
    }
  }

  #renderNow() {
    this.#isRendered = true;
    this.#isRenderPending = false;
    if (this.#isCopy) {
      // The authored children stayed with the original, so rendering again would empty the copy.
      console.warn(`Prism: this <${this.localName}> is a copy of a rendered element and cannot re-render.`, this);
      return;
    }
    const focus = rememberFocus(this);
    try {
      this.replaceChildren(...[this.render()].flat(Infinity).filter(Boolean));
      this.setAttribute(RENDERED_ATTRIBUTE, "");
      this.constructor.init?.(this);
      this.rendered?.();
      restoreFocus(this, focus);
    } catch (error) {
      console.error(`Prism: could not render <${this.localName}>.`, this, error);
    }
  }
}

let hostSheet = null;

function setHostDisplay(tagName, display) {
  if (typeof CSSStyleSheet === "undefined" || !document.adoptedStyleSheets) return;
  if (!hostSheet) {
    hostSheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, hostSheet];
  }
  // :where() keeps specificity at zero so a page can still override the host's display.
  hostSheet.insertRule(`:where(${tagName}) { display: ${display}; }`);
}

function installProps(elementClass) {
  const names = Object.keys(elementClass.props);
  Object.defineProperty(elementClass, "observedAttributes", { value: names.map(toAttributeName), configurable: true });
  for (const name of names) {
    Object.defineProperty(elementClass.prototype, name, {
      get() {
        return this.getProp(name);
      },
      set(value) {
        this.setProp(name, value);
      },
      configurable: true,
    });
  }
}

/**
 * Registers a Prism element. Safe to call twice (a second module copy on the page is ignored).
 * @param {string} tagName e.g. "pz-tabs"
 * @param {typeof PrismElement} elementClass
 */
export function define(tagName, elementClass) {
  if (typeof customElements === "undefined" || customElements.get(tagName)) return;
  installProps(elementClass);
  setHostDisplay(tagName, elementClass.display);
  customElements.define(tagName, elementClass);
}
