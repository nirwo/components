// Motion group, "light" family: Refraction, HuePicker and SchemeToggle.
import { define, el, svg, uid } from "./base.js";
import { hasRequired, reflect } from "./core-util.js";
import { MotionLightElement } from "./motion-light-2.js";

const MAX_BANDS = 8;
const SUN_RAYS =
  "M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6";
const MOON = "M15.5 14.5A6.2 6.2 0 0 1 9.2 5.2 6.4 6.4 0 1 0 15.5 14.5Z";

function createPrism() {
  return svg(
    "svg",
    { class: "pz-refraction__prism", viewBox: "0 0 200 180" },
    svg("line", { class: "pz-refraction__ray", x1: -60, y1: 112, x2: 52, y2: 96 }),
    svg("path", { class: "pz-refraction__body", d: "M100 8 L192 168 H8 Z" }),
    svg("path", { class: "pz-refraction__inside", d: "M52 96 L142 82 L152 100 Z" }),
    svg("path", { class: "pz-refraction__edge", d: "M100 8 L8 168" }),
  );
}

/** <pz-refraction>: a beam goes into a glass prism and leaves as the labelled `bands`. */
class PzRefraction extends MotionLightElement {
  static props = { label: "string", bands: "json", pauseLabel: "string", playLabel: "string" };
  static rootClass = "pz-refraction";

  render() {
    if (!hasRequired(this, "label", "bands")) return [];
    const bands = this.bands.slice(0, MAX_BANDS);
    const button = el(
      "button",
      { type: "button", class: "pz-btn", "data-variant": "quiet", "data-size": "sm", "data-pz-play-label": this.playLabel ?? "Play light" },
      this.pauseLabel ?? "Pause light",
    );
    return el(
      "figure",
      { class: "pz-refraction", "aria-label": this.label, style: `--pz-n:${bands.length}` },
      el("canvas", { class: "pz-refraction__light", "aria-hidden": "true" }),
      el("div", { class: "pz-refraction__glass", "aria-hidden": "true" }, el("div", { class: "pz-refraction__mark" }), createPrism()),
      el(
        "ul",
        { class: "pz-refraction__bands" },
        bands.map((band, index) =>
          el(
            "li",
            { class: "pz-refraction__band", "data-tone": band.tone, style: `--pz-i:${index}` },
            el("span", {}, band.label),
            band.detail && el("small", {}, band.detail),
          ),
        ),
      ),
      el("div", { class: "pz-refraction__pause" }, button),
    );
  }
}

/** <pz-hue-picker>: recolours the scope around it; fires "pz:valuechange" with `{ value }`. */
class PzHuePicker extends MotionLightElement {
  // `scope` is the id of the scope to change, when it is not the one around the element.
  static props = { label: "string", options: "json", value: "number", scope: "string" };
  static rootClass = "pz-hues";

  render() {
    if (!hasRequired(this, "label", "options")) return [];
    const name = uid("pz-hues");
    return el(
      "fieldset",
      { class: "pz-hues", "data-pz-scope": this.scope },
      el("legend", { class: "pz-label" }, this.label),
      el(
        "div",
        { class: "pz-hues__list" },
        this.options.map(({ label, hue }) => {
          const radio = el("input", { type: "radio", name, value: hue, checked: hue === this.value });
          return el("label", { class: "pz-hues__option", style: `--pz-swatch:${Number(hue)}` }, radio, label);
        }),
      ),
    );
  }

  rendered() {
    this.root?.addEventListener("pz:valuechange", (event) => reflect(this, "value", event.detail.value));
  }

  /** `value` marks a swatch; it does not recolour the scope, so a slider can drive both. */
  update(name) {
    if (name !== "value" || !this.root) return false;
    for (const radio of this.root.querySelectorAll("input")) radio.checked = Number(radio.value) === this.value;
    return true;
  }
}

/** <pz-scheme-toggle>: switches the scope around it to light or dark; fires "pz:schemechange". */
class PzSchemeToggle extends MotionLightElement {
  static props = { label: "string", scope: "string" };
  static rootClass = "pz-scheme";

  render() {
    return el(
      "button",
      { type: "button", class: "pz-scheme", "aria-label": this.label ?? "Dark mode", "aria-pressed": "false", "data-pz-scope": this.scope },
      svg(
        "svg",
        { viewBox: "0 0 24 24", "aria-hidden": "true" },
        svg("g", { class: "pz-scheme__sun" }, svg("circle", { cx: 12, cy: 12, r: 4 }), svg("path", { d: SUN_RAYS })),
        svg("path", { class: "pz-scheme__moon", d: MOON }),
      ),
    );
  }
}

define("pz-refraction", PzRefraction);
define("pz-hue-picker", PzHuePicker);
define("pz-scheme-toggle", PzSchemeToggle);
