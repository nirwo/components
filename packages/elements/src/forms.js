// Forms group entry: <pz-select>, <pz-textarea>, <pz-radio-cards>, <pz-number-stepper>, and the
// rest of the group through forms-2.js and forms-3.js. Native controls render in the light DOM,
// so they submit with an enclosing <form>.
import "./forms-2.js";
import "./forms-3.js";
import { init } from "../../html/src/forms.js";
import { define, el, uid } from "./base.js";
import { FormElement, nativeAttributes, note, reportMissing } from "./forms-shared.js";

const DEFAULT_ROWS = 4;
const DEFAULT_MIN = 0;
const DEFAULT_STEP = 1;
const SELECT_NATIVE = ["name", "required", "disabled", "autocomplete"];
const TEXTAREA_NATIVE = ["name", "required", "disabled", "readonly", "placeholder", "maxlength", "minlength", "autocomplete"];

/**
 * <pz-select>: pick one value from a longer list with the platform's own menu.
 * Options come from the `options` JSON prop or from authored <option> / <optgroup> children.
 */
class PrismSelect extends FormElement {
  static props = {
    label: "string",
    hint: "string",
    error: "string",
    options: "json",
    placeholder: "string",
    value: "string",
    name: "string",
    required: "boolean",
    disabled: "boolean",
    autocomplete: "string",
  };
  static init = init;

  #buildOptions(value) {
    const placeholder = this.getProp("placeholder");
    const listed = (this.getProp("options") ?? []).map((option) =>
      el("option", { value: option.value, disabled: option.isDisabled, selected: option.value === value }, option.label),
    );
    const first = placeholder ? el("option", { value: "", disabled: true, selected: value === undefined }, placeholder) : null;
    return [first, listed, this.slotted().filter((node) => node.nodeType === Node.ELEMENT_NODE)];
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const [hint, error, value] = [this.getProp("hint"), this.getProp("error"), this.getProp("value")];
    const id = uid("pz-select");
    const noteId = hint || error ? `${id}-note` : undefined;
    const select = el(
      "select",
      {
        id,
        class: "pz-select__input",
        "aria-invalid": error ? "true" : false,
        "aria-describedby": noteId,
        ...nativeAttributes(this, SELECT_NATIVE),
      },
      this.#buildOptions(value),
    );
    // Authored <option> children carry no `selected` for the value prop, so set it on the control.
    if (value !== undefined) select.value = value;
    return el(
      "div",
      { class: "pz-select" },
      el("label", { class: "pz-label", for: id }, label),
      el("div", { class: "pz-select__wrap" }, select),
      note(noteId, { hint, error }),
    );
  }
}

/**
 * <pz-textarea>: longer free text, with a live character count when `maxlength` is set.
 * The starting text is the `value` prop or, without one, the element's own text.
 */
class PrismTextarea extends FormElement {
  static props = {
    label: "string",
    hint: "string",
    error: "string",
    value: "string",
    rows: "number",
    name: "string",
    required: "boolean",
    disabled: "boolean",
    readonly: "boolean",
    placeholder: "string",
    maxlength: "number",
    minlength: "number",
    autocomplete: "string",
  };
  static init = init;

  #buildCount(length) {
    const limit = this.getProp("maxlength");
    if (limit === undefined) return null;
    return el(
      "p",
      { class: "pz-textarea__count" },
      el("span", { "aria-hidden": "true" }, `${length} / ${limit}`),
      el("span", { class: "pz-sr", "aria-live": "polite" }),
    );
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const [hint, error] = [this.getProp("hint"), this.getProp("error")];
    const text = this.getProp("value") ?? this.slottedText;
    const id = uid("pz-textarea");
    const noteId = hint || error ? `${id}-note` : undefined;
    const attributes = {
      id,
      class: "pz-textarea__input",
      dir: "auto",
      rows: this.getProp("rows") ?? DEFAULT_ROWS,
      "aria-invalid": error ? "true" : false,
      "aria-describedby": noteId,
      ...nativeAttributes(this, TEXTAREA_NATIVE),
    };
    return el(
      "div",
      { class: "pz-textarea" },
      el("label", { class: "pz-label", for: id }, label),
      el("textarea", attributes, text),
      el("div", { class: "pz-textarea__foot" }, note(noteId, { hint, error }), this.#buildCount(text.length)),
    );
  }
}

/**
 * <pz-radio-cards>: pick one option when each needs a title and a sentence of explanation.
 * `options` is a JSON list of { value, title, description?, meta?, isDisabled? }.
 */
class PrismRadioCards extends FormElement {
  static props = { label: "string", options: "json", value: "string", hint: "string", name: "string" };
  static init = init;

  #buildCard(option, name) {
    const isChecked = option.value === this.getProp("value");
    return el(
      "label",
      { class: "pz-radio-cards__card" },
      el("input", {
        type: "radio",
        class: "pz-radio-cards__input",
        name,
        value: option.value,
        checked: isChecked,
        disabled: option.isDisabled,
      }),
      el("span", { class: "pz-radio-cards__mark", "aria-hidden": "true" }),
      el(
        "span",
        { class: "pz-radio-cards__text" },
        el("span", { class: "pz-radio-cards__title", dir: "auto" }, option.title),
        option.description ? el("span", { class: "pz-radio-cards__description", dir: "auto" }, option.description) : null,
      ),
      option.meta ? el("span", { class: "pz-radio-cards__meta" }, option.meta) : null,
    );
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const hint = this.getProp("hint");
    const id = uid("pz-radio-cards");
    const hintId = hint ? `${id}-hint` : undefined;
    const name = this.getProp("name") ?? id;
    return el(
      "fieldset",
      { class: "pz-radio-cards", "aria-describedby": hintId },
      el("legend", { class: "pz-label" }, label),
      el(
        "div",
        { class: "pz-radio-cards__grid" },
        (this.getProp("options") ?? []).map((option) => this.#buildCard(option, name)),
      ),
      hint ? el("p", { id: hintId, class: "pz-hint" }, hint) : null,
    );
  }
}

/**
 * <pz-number-stepper>: a small whole or stepped number, adjustable by typing, arrow keys, or
 * the minus and plus buttons.
 */
class PrismNumberStepper extends FormElement {
  static props = {
    label: "string",
    min: "number",
    max: "number",
    step: "number",
    value: "number",
    hint: "string",
    error: "string",
    name: "string",
    isDisabled: "boolean",
  };
  static init = init;

  #buildInput(id, noteId) {
    const step = this.getProp("step") ?? DEFAULT_STEP;
    return el("input", {
      id,
      class: "pz-numstep__input",
      type: "number",
      inputmode: Number.isInteger(step) ? "numeric" : "decimal",
      name: this.getProp("name"),
      min: this.getProp("min") ?? DEFAULT_MIN,
      max: this.getProp("max"),
      step,
      disabled: this.getProp("isDisabled"),
      "aria-invalid": this.getProp("error") ? "true" : false,
      "aria-describedby": noteId,
      value: this.getProp("value"),
    });
  }

  #buildButton(action, isPlus) {
    return el(
      "button",
      { type: "button", class: "pz-numstep__button", "aria-label": `${action} ${this.getProp("label")}` },
      el("span", { class: "pz-numstep__glyph", "data-plus": isPlus, "aria-hidden": "true" }),
    );
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const [hint, error] = [this.getProp("hint"), this.getProp("error")];
    const id = uid("pz-numstep");
    const noteId = hint || error ? `${id}-note` : undefined;
    return el(
      "div",
      { class: "pz-numstep" },
      el("label", { class: "pz-label", for: id }, label),
      el(
        "div",
        { class: "pz-numstep__row", "data-invalid": Boolean(error) },
        this.#buildButton("Decrease", false),
        this.#buildInput(id, noteId),
        this.#buildButton("Increase", true),
      ),
      note(noteId, { hint, error }),
    );
  }
}

define("pz-select", PrismSelect);
define("pz-textarea", PrismTextarea);
define("pz-radio-cards", PrismRadioCards);
define("pz-number-stepper", PrismNumberStepper);
