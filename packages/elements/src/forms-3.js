// Forms group, part 3: <pz-file-drop>, <pz-search-field>, <pz-password-field>.
import { init, setPasswordStrength } from "../../html/src/forms.js";
import { define, el, svg, uid } from "./base.js";
import { FormElement, nativeAttributes, note, reportMissing } from "./forms-shared.js";

const UPLOAD_PATH = "M12 16V4m0 0L7 9m5-5l5 5M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2";
const SEARCH_PATH = "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zm4.7-1.8L20 20";
const EYE_PATH = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z";
const EYE_PUPIL = { cx: "12", cy: "12", r: "2.75" };
const STRENGTH_STEPS = [1, 2, 3, 4];
const DEFAULT_STRENGTH_LABELS = ["Too easy to guess", "Weak", "Fair", "Good", "Strong"];
const SEARCH_NATIVE = ["name", "required", "disabled", "placeholder", "autocomplete"];
const PASSWORD_NATIVE = ["name", "required", "disabled", "placeholder", "autocomplete", "minlength", "maxlength"];

function icon(className, ...shapes) {
  return svg("svg", { class: className, viewBox: "0 0 24 24", "aria-hidden": "true" }, shapes);
}

/**
 * <pz-file-drop>: choose files by dropping them or by opening the native picker, then see
 * what was chosen. Has no `value`; listen for pz:fileschange.
 */
class PrismFileDrop extends FormElement {
  static props = { label: "string", hint: "string", accept: "string", multiple: "boolean", name: "string", isDisabled: "boolean" };
  static init = init;
  static valueEvent = null;

  #buildInput(id) {
    return el("input", {
      class: "pz-filedrop__input",
      type: "file",
      name: this.getProp("name"),
      accept: this.getProp("accept"),
      multiple: this.getProp("multiple"),
      disabled: this.getProp("isDisabled"),
      "aria-labelledby": `${id}-title`,
      "aria-describedby": `${id}-hint`,
    });
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const id = uid("pz-filedrop");
    // The behaviour swaps this exact opening sentence for "Let go to add" while files hover.
    const lead = `Drop ${this.getProp("multiple") ? "files" : "a file"} here, or press to browse.`;
    const hintText = [lead, this.getProp("hint")].filter(Boolean).join(" ");
    return el(
      "div",
      { class: "pz-filedrop" },
      el(
        "label",
        { class: "pz-filedrop__zone", "data-disabled": this.getProp("isDisabled") },
        this.#buildInput(id),
        icon("pz-filedrop__icon", svg("path", { d: UPLOAD_PATH })),
        el("span", { id: `${id}-title`, class: "pz-filedrop__title" }, label),
        el("span", { id: `${id}-hint`, class: "pz-filedrop__hint" }, hintText),
      ),
      el("div", { role: "status" }),
    );
  }
}

/**
 * <pz-search-field>: a search box with a clear button once there is something to clear.
 * The shortcut hint is the `shortcut` attribute or children with slot="shortcut".
 */
class PrismSearchField extends FormElement {
  static props = {
    label: "string",
    isLabelHidden: "boolean",
    value: "string",
    shortcut: "string",
    name: "string",
    required: "boolean",
    disabled: "boolean",
    placeholder: "string",
    autocomplete: "string",
  };
  static init = init;

  #buildShortcut() {
    const content = this.hasSlotted("shortcut") ? this.slotted("shortcut") : this.getProp("shortcut");
    return content ? el("kbd", { class: "pz-search__shortcut" }, content) : null;
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const isLabelHidden = this.getProp("isLabelHidden");
    const id = uid("pz-search");
    const attributes = {
      id,
      class: "pz-search__input",
      type: "search",
      dir: "auto",
      enterkeyhint: "search",
      value: this.getProp("value"),
      ...nativeAttributes(this, SEARCH_NATIVE),
    };
    return el(
      "div",
      { class: "pz-search" },
      el("label", { class: isLabelHidden ? "pz-sr" : "pz-label", for: id }, label),
      el(
        "div",
        { class: "pz-search__wrap", "data-bare": isLabelHidden },
        icon("pz-search__icon", svg("path", { d: SEARCH_PATH })),
        el("input", attributes),
        this.#buildShortcut(),
      ),
    );
  }
}

/**
 * <pz-password-field>: a password box with a show/hide toggle and, when `strength` is set, a
 * labelled strength meter. Score the password yourself; 0 is weakest, 4 strongest.
 */
class PrismPasswordField extends FormElement {
  static props = {
    label: "string",
    hint: "string",
    error: "string",
    strength: "number",
    strengthLabels: "json",
    value: "string",
    name: "string",
    required: "boolean",
    disabled: "boolean",
    placeholder: "string",
    autocomplete: "string",
    minlength: "number",
    maxlength: "number",
  };
  static init = init;
  // The html behaviour fires no event for this field, so follow the input's own.
  static valueEvent = "input";

  readValue(event) {
    return event.target.value;
  }

  /** Moves the meter in place through the html setter, so typing is not interrupted. */
  update(name) {
    const field = this.querySelector(".pz-password");
    const strength = this.getProp("strength");
    const isMeterChange = name === "strength" || name === "strengthLabels";
    const isValidStrength = Number.isInteger(strength) && strength >= 0 && strength < DEFAULT_STRENGTH_LABELS.length;
    if (!isMeterChange || !isValidStrength || !field?.querySelector(".pz-password__strength")) return false;
    setPasswordStrength(field, strength, this.getProp("strengthLabels") ?? DEFAULT_STRENGTH_LABELS);
    return true;
  }

  #buildMeter(id, strength) {
    const labels = this.getProp("strengthLabels") ?? DEFAULT_STRENGTH_LABELS;
    return el(
      "p",
      { id: `${id}-strength`, class: "pz-password__strength", "data-strength": strength },
      el(
        "span",
        { class: "pz-password__bars", "aria-hidden": "true" },
        STRENGTH_STEPS.map((step) => el("span", { class: "pz-password__bar", "data-on": step <= strength })),
      ),
      el("span", { class: "pz-password__level", "aria-live": "polite" }, `Strength: ${labels[strength]}`),
    );
  }

  #buildInput(id, describedBy) {
    return el("input", {
      id,
      class: "pz-password__input",
      type: "password",
      dir: "ltr",
      autocapitalize: "none",
      spellcheck: "false",
      "aria-invalid": this.getProp("error") ? "true" : false,
      "aria-describedby": describedBy,
      value: this.getProp("value"),
      ...nativeAttributes(this, PASSWORD_NATIVE),
    });
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const [hint, error, strength] = [this.getProp("hint"), this.getProp("error"), this.getProp("strength")];
    const id = uid("pz-password");
    const noteId = hint || error ? `${id}-note` : undefined;
    const hasMeter = strength !== undefined;
    const describedBy = [noteId, hasMeter && `${id}-strength`].filter(Boolean).join(" ") || undefined;
    const toggle = el(
      "button",
      { type: "button", class: "pz-password__toggle", "aria-pressed": "false", "aria-label": "Show password" },
      icon("pz-password__icon", svg("path", { d: EYE_PATH }), svg("circle", EYE_PUPIL)),
    );
    return el(
      "div",
      { class: "pz-password" },
      el("label", { class: "pz-label", for: id }, label),
      el("div", { class: "pz-password__wrap" }, this.#buildInput(id, describedBy), toggle),
      hasMeter ? this.#buildMeter(id, strength) : null,
      note(noteId, { hint, error }),
    );
  }
}

define("pz-file-drop", PrismFileDrop);
define("pz-search-field", PrismSearchField);
define("pz-password-field", PrismPasswordField);
