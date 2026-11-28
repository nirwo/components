// Shared by the forms elements: the live `value` prop, the required label and the hint paragraph.
import { PrismElement, el } from "./base.js";

const VALUE_PROP = "value";
const VALUE_ATTRIBUTE = "value";
const FORM_INPUT_SELECTOR = ":scope > input[data-pz-form-value]";

/**
 * Base for form elements. Keeps the `value` property equal to what the user last entered, so
 * reading it is current and a re-render (for example after `hint` changes) keeps the entry.
 */
export class FormElement extends PrismElement {
  /** Event from the html behaviour that carries the new value. Null for elements with no value. */
  static valueEvent = "pz:valuechange";

  /**
   * For controls with no single native input (code boxes, tags): turns the value into the text a
   * hidden input submits under `name`. Null for elements whose own input carries the name.
   * @type {((value: unknown) => string) | null}
   */
  static formText = null;

  #hasLiveValue = false;
  #liveValue = undefined;

  constructor() {
    super();
    const eventName = this.constructor.valueEvent;
    if (eventName) this.addEventListener(eventName, (event) => this.#keepValue(event));
  }

  /** Reads the value out of the event. Elements that listen to a native event override this. */
  readValue(event) {
    return event.detail?.value;
  }

  getProp(name) {
    if (name === VALUE_PROP && this.#hasLiveValue) return this.#liveValue;
    return super.getProp(name);
  }

  setProp(name, value) {
    if (name === VALUE_PROP) this.#hasLiveValue = false;
    super.setProp(name, value);
  }

  attributeChangedCallback(attributeName, before, after) {
    const isValue = attributeName === VALUE_ATTRIBUTE;
    // Writing the attribute's current text again still means "go back to this value" once the user has typed.
    const isReset = isValue && before === after && this.#hasLiveValue;
    if (isValue) this.#hasLiveValue = false;
    super.attributeChangedCallback(attributeName, before, after);
    if (isReset && !this.update(VALUE_PROP)) this.requestRender();
  }

  #keepValue(event) {
    const isOwn = event.target instanceof Element && event.target.closest(this.localName) === this;
    if (!isOwn) return;
    this.#liveValue = this.readValue(event);
    this.#hasLiveValue = true;
    this.#syncFormInput();
  }

  rendered() {
    this.#syncFormInput();
  }

  #syncFormInput() {
    const toText = this.constructor.formText;
    const name = this.getProp("name");
    if (!toText || !name) return;
    let input = this.querySelector(FORM_INPUT_SELECTOR);
    if (!input) {
      input = el("input", { type: "hidden", "data-pz-form-value": true });
      this.append(input);
    }
    input.name = name;
    input.value = toText(this.getProp(VALUE_PROP));
  }
}

/**
 * Reports a missing required attribute and returns the empty render.
 * @param {HTMLElement} element
 * @param {string} attributeName
 */
export function reportMissing(element, attributeName) {
  console.error(`Prism: <${element.localName}> needs a "${attributeName}" attribute.`, element);
  return [];
}

/**
 * The hint paragraph under a field. An error replaces the hint and marks it as an error.
 * @param {string | undefined} noteId undefined when there is neither hint nor error
 * @param {{ hint?: string, error?: string }} texts
 */
export function note(noteId, { hint, error }) {
  if (!noteId) return null;
  return el("p", { id: noteId, class: "pz-hint", "data-error": Boolean(error) }, error || hint);
}

/**
 * Collects props that go unchanged onto the native control, e.g. name, required, disabled.
 * @param {PrismElement} element
 * @param {ReadonlyArray<string>} names
 */
export function nativeAttributes(element, names) {
  return Object.fromEntries(names.map((name) => [name, element.getProp(name)]));
}
