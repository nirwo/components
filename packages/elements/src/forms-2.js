// Forms group, part 2: <pz-otp-input>, <pz-tag-input>, <pz-rating>.
import { init } from "../../html/src/forms.js";
import { define, el, svg, uid } from "./base.js";
import { FormElement, note, reportMissing } from "./forms-shared.js";

const DEFAULT_OTP_LENGTH = 6;
const DEFAULT_RATING_MAX = 5;
const STAR_PATH = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z";
const PERCENT = 100;
const FILL_DECIMALS = 2;

/**
 * <pz-otp-input>: one box per character of a short verification code. Typing advances,
 * Backspace goes back, paste fills every box.
 */
class PrismOtpInput extends FormElement {
  static props = {
    label: "string",
    length: "number",
    value: "string",
    isAlphanumeric: "boolean",
    hint: "string",
    error: "string",
    isDisabled: "boolean",
    name: "string",
  };
  static init = init;
  static formText = (code) => code ?? "";

  #buildBox(index, length) {
    return el("input", {
      class: "pz-otp__box",
      type: "text",
      inputmode: this.getProp("isAlphanumeric") ? "text" : "numeric",
      autocomplete: index === 0 ? "one-time-code" : "off",
      autocapitalize: "characters",
      "aria-label": `Character ${index + 1} of ${length}`,
      "aria-invalid": this.getProp("error") ? "true" : false,
      value: (this.getProp("value") ?? "")[index],
    });
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const [hint, error] = [this.getProp("hint"), this.getProp("error")];
    const length = this.getProp("length") ?? DEFAULT_OTP_LENGTH;
    const noteId = hint || error ? `${uid("pz-otp")}-note` : undefined;
    return el(
      "fieldset",
      { class: "pz-otp", disabled: this.getProp("isDisabled"), "aria-describedby": noteId },
      el("legend", { class: "pz-label" }, label),
      el(
        "div",
        { class: "pz-otp__row", dir: "ltr" },
        Array.from({ length }, (_, index) => this.#buildBox(index, length)),
      ),
      note(noteId, { hint, error }),
    );
  }
}

function buildTag(tag) {
  return el(
    "li",
    { class: "pz-tags__tag" },
    el("span", { class: "pz-tags__text", dir: "auto" }, tag),
    el(
      "button",
      { type: "button", class: "pz-tags__remove", "aria-label": `Remove ${tag}` },
      el("span", { class: "pz-tags__cross", "aria-hidden": "true" }),
    ),
  );
}

/**
 * <pz-tag-input>: free-form labels. Enter or a comma adds one, Backspace in the empty box
 * removes the last. `value` is a JSON array of strings.
 */
class PrismTagInput extends FormElement {
  static props = { label: "string", value: "json", placeholder: "string", hint: "string", error: "string", maxTags: "number", name: "string" };
  static init = init;
  /** Tags never contain a comma (typing one adds the tag), so a comma-separated list is unambiguous. */
  static formText = (tags) => (tags ?? []).join(",");

  #buildBox(id, noteId) {
    const tags = this.getProp("value") ?? [];
    const [placeholder, error] = [this.getProp("placeholder"), this.getProp("error")];
    const hasTags = tags.length > 0;
    const list = el(
      "ul",
      { class: "pz-tags__list", "aria-label": `${this.getProp("label")}, ${tags.length} added` },
      tags.map((tag) => buildTag(tag)),
    );
    const input = el("input", {
      id,
      class: "pz-tags__input",
      type: "text",
      dir: "auto",
      enterkeyhint: "done",
      "aria-invalid": error ? "true" : false,
      "aria-describedby": noteId,
      // The behaviour reads the placeholder from the data hook while the list hides the real one.
      placeholder: hasTags ? undefined : placeholder,
      "data-pz-placeholder": hasTags ? placeholder : undefined,
    });
    return el("div", { class: "pz-tags__box", "data-invalid": Boolean(error) }, hasTags ? list : null, input);
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const [hint, error] = [this.getProp("hint"), this.getProp("error")];
    const id = uid("pz-tags");
    const noteId = hint || error ? `${id}-note` : undefined;
    return el(
      "div",
      { class: "pz-tags", "data-pz-max-tags": this.getProp("maxTags") },
      el("label", { class: "pz-label", for: id }, label),
      this.#buildBox(id, noteId),
      note(noteId, { hint, error }),
      el("p", { class: "pz-sr", role: "status" }),
    );
  }
}

function buildStar() {
  return svg("svg", { class: "pz-rating__icon", viewBox: "0 0 24 24", "aria-hidden": "true" }, svg("path", { d: STAR_PATH }));
}

/**
 * <pz-rating>: a 1 to N star score. Arrow keys change it; with `is-read-only` it displays an
 * existing score, fractions included, instead of asking for one.
 */
class PrismRating extends FormElement {
  static props = { label: "string", max: "number", value: "number", isReadOnly: "boolean", name: "string" };
  static init = init;

  #buildDisplay(score, max) {
    const fill = Number(((score / max) * PERCENT).toFixed(FILL_DECIMALS));
    const stars = () => Array.from({ length: max }, buildStar);
    return el(
      "div",
      { class: "pz-rating", "data-readonly": true },
      el("span", { class: "pz-sr" }, `${this.getProp("label")}: ${score} out of ${max} stars`),
      el(
        "span",
        { class: "pz-rating__stars", "aria-hidden": "true", style: `--pz-rating-fill: ${fill}%` },
        stars(),
        el("span", { class: "pz-rating__fill" }, stars()),
      ),
      el("span", { class: "pz-rating__value", "aria-hidden": "true" }, String(score)),
    );
  }

  #buildStarLabel(count, current, name) {
    return el(
      "label",
      { class: "pz-rating__star", "data-filled": count <= current },
      el("input", { type: "radio", class: "pz-rating__input", name, value: count, checked: count === current }),
      buildStar(),
      el("span", { class: "pz-sr" }, `${count} ${count === 1 ? "star" : "stars"}`),
    );
  }

  render() {
    const label = this.getProp("label");
    if (!label) return reportMissing(this, "label");
    const max = this.getProp("max") ?? DEFAULT_RATING_MAX;
    const current = Math.min(max, Math.max(0, this.getProp("value") ?? 0));
    if (this.getProp("isReadOnly")) return this.#buildDisplay(current, max);
    const name = this.getProp("name") ?? uid("pz-rating");
    const counts = Array.from({ length: max }, (_, index) => index + 1);
    return el(
      "fieldset",
      { class: "pz-rating" },
      el("legend", { class: "pz-label" }, label),
      el(
        "div",
        { class: "pz-rating__row" },
        counts.map((count) => this.#buildStarLabel(count, current, name)),
        el("output", { class: "pz-rating__value" }, current > 0 ? `${current} of ${max}` : "Not rated yet"),
      ),
    );
  }
}

define("pz-otp-input", PrismOtpInput);
define("pz-tag-input", PrismTagInput);
define("pz-rating", PrismRating);
