// Core form controls: field, switch, checkbox, segmented, slider, meter and prompt box.
import { init, setFieldError, setMeter } from "../../html/src/core.js";

import { PrismElement, define, el, uid } from "./base.js";
import { hasRequired, reflect } from "./core-util.js";

const DEFAULT_SLIDER_MIN = 0;
const DEFAULT_SLIDER_MAX = 100;
const DEFAULT_SLIDER_STEP = 1;
const DEFAULT_METER_MAX = 100;
const VALUE_CHANGE_EVENT = "pz:valuechange";

/** <pz-field>: a labelled text input with an optional hint, or an error that replaces it. */
class FieldElement extends PrismElement {
  static props = {
    label: "string",
    hint: "string",
    error: "string",
    type: "string",
    name: "string",
    value: "string",
    placeholder: "string",
    autocomplete: "string",
    required: "boolean",
    disabled: "boolean",
  };

  render() {
    if (!hasRequired(this, "label")) return [];
    const id = uid("pz-field");
    const noteId = `${id}-note`;
    const hint = this.getProp("hint");
    const typed = this.querySelector(".pz-field__input")?.value;
    const input = el("input", { ...this.#inputAttributes(id), "aria-describedby": hint ? noteId : null });
    // What the user typed outlives a re-render caused by another prop.
    if (typed !== undefined) input.value = typed;
    return el(
      "div",
      { class: "pz-field" },
      el("label", { class: "pz-label", for: id }, this.getProp("label")),
      input,
      hint ? el("p", { id: noteId, class: "pz-hint" }, hint) : null,
    );
  }

  rendered() {
    const error = this.getProp("error");
    const field = this.querySelector(".pz-field");
    if (error && field) setFieldError(field, error);
  }

  update(name) {
    const field = this.querySelector(".pz-field");
    if (!field) return false;
    if (name === "error") setFieldError(field, this.getProp("error") || null);
    else if (name === "value") field.querySelector(".pz-field__input").value = this.getProp("value") ?? "";
    else return false;
    return true;
  }

  #inputAttributes(id) {
    return {
      id,
      class: "pz-field__input",
      type: this.getProp("type"),
      name: this.getProp("name"),
      placeholder: this.getProp("placeholder"),
      autocomplete: this.getProp("autocomplete"),
      required: Boolean(this.getProp("required")),
      disabled: Boolean(this.getProp("disabled")),
      value: this.getProp("value"),
    };
  }
}

/** <pz-checkbox>: a choice that is submitted with a form; listen for the native "change". */
class CheckboxElement extends PrismElement {
  static props = {
    label: "string",
    name: "string",
    value: "string",
    checked: "boolean",
    disabled: "boolean",
    required: "boolean",
  };
  static className = "pz-check";
  static role = null;

  render() {
    if (!hasRequired(this, "label")) return [];
    const input = el("input", {
      type: "checkbox",
      role: this.constructor.role,
      name: this.getProp("name"),
      value: this.getProp("value"),
      checked: Boolean(this.getProp("checked")),
      disabled: Boolean(this.getProp("disabled")),
      required: Boolean(this.getProp("required")),
    });
    input.addEventListener("change", () => reflect(this, "checked", input.checked));
    return el("label", { class: this.constructor.className }, input, this.getProp("label"));
  }

  update(name) {
    const input = this.querySelector("input");
    if (!input || (name !== "checked" && name !== "disabled")) return false;
    input[name] = Boolean(this.getProp(name));
    return true;
  }
}

/** <pz-switch>: an on/off setting that applies immediately; listen for the native "change". */
class SwitchElement extends CheckboxElement {
  static className = "pz-switch";
  static role = "switch";
}

/** <pz-segmented>: pick one of a few options; fires "pz:valuechange" with `{ value }`. */
class SegmentedElement extends PrismElement {
  static props = { label: "string", options: "json", value: "string", defaultValue: "string" };
  static init = init;

  render() {
    if (!hasRequired(this, "label", "options")) return [];
    const options = this.getProp("options");
    const name = uid("pz-seg");
    const selected = this.getProp("value") ?? this.getProp("defaultValue") ?? options[0]?.value;
    const index = Math.max(0, options.findIndex((option) => String(option.value) === String(selected)));
    const radios = options.map((option, position) => {
      const radio = el("input", { type: "radio", name, value: option.value, checked: position === index });
      return el("label", { class: "pz-seg__option" }, radio, option.label);
    });
    const thumb = el("span", { class: "pz-seg__thumb", "aria-hidden": "true" });
    return el(
      "fieldset",
      { class: "pz-seg" },
      el("legend", { class: "pz-label" }, this.getProp("label")),
      el("div", { class: "pz-seg__track", style: `--pz-n: ${options.length}; --pz-i: ${index}` }, thumb, radios),
    );
  }

  rendered() {
    const root = this.querySelector(".pz-seg");
    root?.addEventListener(VALUE_CHANGE_EVENT, (event) => reflect(this, "value", event.detail.value));
  }

  /** A value that is already checked came from the user; anything else re-renders. */
  update(name) {
    return name === "value" && this.querySelector("input:checked")?.value === this.getProp("value");
  }
}

/** <pz-slider>: a labelled range; fires "pz:valuechange" with `{ value }` while dragging. */
class SliderElement extends PrismElement {
  static props = {
    label: "string",
    min: "number",
    max: "number",
    step: "number",
    value: "number",
    defaultValue: "number",
    format: "string",
    track: "string",
  };
  static init = init;

  render() {
    if (!hasRequired(this, "label")) return [];
    const id = uid("pz-slider");
    const min = this.getProp("min") ?? DEFAULT_SLIDER_MIN;
    const track = this.getProp("track");
    const input = el("input", {
      id,
      type: "range",
      min,
      max: this.getProp("max") ?? DEFAULT_SLIDER_MAX,
      step: this.getProp("step") ?? DEFAULT_SLIDER_STEP,
      value: this.getProp("value") ?? this.getProp("defaultValue") ?? min,
    });
    // Set as a property: the value is any CSS background and must not be parsed as a style list.
    if (track) input.style.setProperty("--pz-track", track);
    const head = el(
      "div",
      { class: "pz-slider__head" },
      el("label", { class: "pz-label", for: id }, this.getProp("label")),
      el("output", { class: "pz-slider__value", for: id }),
    );
    return el("div", { class: "pz-slider", "data-pz-format": this.getProp("format") }, head, input);
  }

  rendered() {
    const root = this.querySelector(".pz-slider");
    root?.addEventListener(VALUE_CHANGE_EVENT, (event) => reflect(this, "value", event.detail.value));
  }

  /** A value the input already holds came from the user; anything else re-renders. */
  update(name) {
    const input = this.querySelector("input[type=range]");
    return name === "value" && Boolean(input) && Number(input.value) === this.getProp("value");
  }
}

/** <pz-meter>: a reading against a known limit; turns to the danger colour near the limit. */
class MeterElement extends PrismElement {
  static props = { label: "string", value: "number", max: "number", valueText: "string" };

  render() {
    if (!hasRequired(this, "label")) return [];
    const id = uid("pz-meter");
    const head = el(
      "div",
      { class: "pz-meter__head" },
      el("span", { class: "pz-label", id }, this.getProp("label")),
      el("span", { class: "pz-meter__value" }),
    );
    const bar = el(
      "div",
      { class: "pz-meter__bar", role: "meter", "aria-labelledby": id, "aria-valuemin": 0 },
      el("div", { class: "pz-meter__fill" }),
    );
    return el("div", { class: "pz-meter" }, head, bar);
  }

  rendered() {
    this.#applyReading();
  }

  update(name) {
    if (name === "label") return false;
    this.#applyReading();
    return true;
  }

  /** setMeter writes the state, the text, the aria values and the fill for the current props. */
  #applyReading() {
    const meter = this.querySelector(".pz-meter");
    if (!meter) return;
    setMeter(meter, {
      value: this.getProp("value") ?? 0,
      max: this.getProp("max") ?? DEFAULT_METER_MAX,
      valueText: this.getProp("valueText") ?? undefined,
    });
  }
}

/** <pz-prompt-box>: a message input that grows with its text; fires "pz:send" with `{ text }`. */
class PromptBoxElement extends PrismElement {
  static props = { label: "string", placeholder: "string", sendLabel: "string" };
  static init = init;

  render() {
    if (!hasRequired(this, "label")) return [];
    const id = uid("pz-prompt");
    const buttonAttributes = { type: "button", class: "pz-btn", "data-variant": "spark", "data-size": "md", disabled: true };
    return el(
      "div",
      { class: "pz-prompt" },
      el("label", { class: "pz-sr", for: id }, this.getProp("label")),
      el("textarea", { id, rows: 1, placeholder: this.getProp("placeholder") }),
      el("button", buttonAttributes, this.getProp("sendLabel") ?? "Send"),
    );
  }
}

define("pz-field", FieldElement);
define("pz-checkbox", CheckboxElement);
define("pz-switch", SwitchElement);
define("pz-segmented", SegmentedElement);
define("pz-slider", SliderElement);
define("pz-meter", MeterElement);
define("pz-prompt-box", PromptBoxElement);
