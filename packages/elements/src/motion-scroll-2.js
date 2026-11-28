// Motion scroll family, second part: <pz-carousel>.
import { init, setCarouselIndex, setCarouselPaused } from "../../html/src/motion-scroll.js";

import { PrismElement, define, el, svg, uid } from "./base.js";
import { ROOT_PROPS, isElement, numberOf, reportMissing, rootAttributes, textOf } from "./motion-entrance-shared.js";

const ICON_PATHS = { pause: "M8 5v14M16 5v14", prev: "M9 5l7 7-7 7", next: "M9 5l7 7-7 7" };
const DEFAULT_LABELS = {
  prevLabel: "Previous slide",
  nextLabel: "Next slide",
  pauseLabel: "Pause slide rotation",
  dotsLabel: "Choose a slide",
  positionLabel: "{position} of {total}",
  dotLabel: "Go to slide {position}",
};
/** Props the html build reads from an attribute each time it needs them, so they change in place. */
const IN_PLACE_ATTRIBUTES = { interval: "data-pz-interval", playLabel: "data-pz-play-label" };

function fillLabel(template, position, total) {
  return template.replace("{position}", String(position)).replace("{total}", String(total));
}

function icon(name) {
  const attributes = { class: "pz-carousel__icon", "data-icon": name, viewBox: "0 0 24 24", "aria-hidden": "true" };
  return svg("svg", attributes, svg("path", { d: ICON_PATHS[name] }));
}

/** A previous or next button. `isDisabled` is the state before the html build has measured anything. */
function stepButton(name, attributes, isDisabled) {
  return el("button", { type: "button", class: "pz-carousel__btn", ...attributes, "aria-disabled": String(isDisabled) }, icon(name));
}

/**
 * Slides on native scroll snapping, with buttons, position dots, arrow keys and optional
 * autoplay. Each child is a slide; a `slot="heading"` child sits beside the buttons.
 */
class Carousel extends PrismElement {
  static props = {
    ...ROOT_PROPS,
    label: "string",
    value: "number",
    hasAutoplay: "boolean",
    interval: "number",
    isPaused: "boolean",
    prevLabel: "string",
    nextLabel: "string",
    pauseLabel: "string",
    playLabel: "string",
    dotsLabel: "string",
    positionLabel: "string",
    dotLabel: "string",
  };
  static init = init;

  /**
   * Where scrolling last came to rest, so a re-render starts on the slide the visitor is at.
   * Kept apart from `value`: writing the prop would scroll, which a visitor's own scroll must not.
   */
  #restingIndex = null;
  /** Whether the visitor stopped autoplay with the pause button: a render must not start it again. */
  #isUserPaused = false;
  #pauseButton = null;

  constructor() {
    super();
    this.addEventListener("pz:valuechange", (event) => {
      if (event.target.parentElement === this) this.#restingIndex = event.detail.value;
    });
    this.addEventListener("pz:pausedchange", (event) => {
      if (event.target.parentElement === this) this.#isUserPaused = event.detail.isPaused;
    });
  }

  /**
   * A render builds a carousel that plays. When the visitor had paused it, the pause is pressed
   * again for them, and the event that press fires is kept quiet: nothing changed for a listener.
   * The html build takes the button off the page when there is nothing to rotate; then it is left.
   */
  rendered() {
    const root = this.querySelector(":scope > .pz-carousel");
    if (!this.#isUserPaused || !root || !this.#pauseButton?.isConnected) return;
    root.addEventListener("pz:pausedchange", (event) => event.stopImmediatePropagation(), { capture: true, once: true });
    this.#pauseButton.click();
  }

  #label(name) {
    return textOf(this, name) ?? DEFAULT_LABELS[name];
  }

  #bar(viewportId) {
    const pauseAttributes = { type: "button", class: "pz-carousel__btn", "aria-label": this.#label("pauseLabel") };
    this.#pauseButton = this.getProp("hasAutoplay") === true ? el("button", pauseAttributes, icon("pause")) : null;
    const controls = el(
      "div",
      { class: "pz-carousel__controls" },
      this.#pauseButton,
      stepButton("prev", { "aria-label": this.#label("prevLabel"), "aria-controls": viewportId }, true),
      stepButton("next", { "aria-label": this.#label("nextLabel"), "aria-controls": viewportId }, false),
    );
    const heading = el("div", { class: "pz-carousel__heading" }, this.slotted("heading"));
    return el("div", { class: "pz-carousel__bar" }, heading, controls);
  }

  #viewport(viewportId, slides) {
    const slideAttributes = { class: "pz-carousel__slide", role: "group", "aria-roledescription": "slide", tabindex: "-1" };
    const template = this.#label("positionLabel");
    const wrapped = slides.map((slide, index) =>
      el("div", { ...slideAttributes, "aria-label": fillLabel(template, index + 1, slides.length) }, slide),
    );
    return el("div", { id: viewportId, class: "pz-carousel__viewport", "aria-live": "polite" }, wrapped);
  }

  #nav(viewportId, count) {
    const template = this.#label("dotLabel");
    const dots = Array.from({ length: count }, (_, index) =>
      el("button", {
        type: "button",
        class: "pz-carousel__dot",
        "aria-label": fillLabel(template, index + 1, count),
        "aria-controls": viewportId,
        "aria-current": index === 0 ? "true" : null,
      }),
    );
    const groupAttributes = { class: "pz-carousel__dots", role: "group", "aria-label": this.#label("dotsLabel"), style: "--pz-carousel-index:0" };
    const mark = el("span", { class: "pz-carousel__mark", "aria-hidden": "true" });
    return el("div", { class: "pz-carousel__nav" }, el("div", groupAttributes, dots, mark));
  }

  render() {
    const label = textOf(this, "label");
    if (label === null) {
      reportMissing(this, "label");
      return [this.slotted("heading"), this.slotted()];
    }
    const slides = this.slotted().filter(isElement);
    const viewportId = uid("pz-carousel");
    const start = this.#restingIndex ?? numberOf(this, "value") ?? 0;
    const attributes = {
      ...rootAttributes(this, "pz-carousel"),
      "aria-roledescription": "carousel",
      "aria-label": label,
      "data-pz-value": start > 0 ? start : null,
      "data-pz-autoplay": this.getProp("hasAutoplay") === true,
      "data-pz-interval": numberOf(this, "interval"),
      "data-pz-paused": this.getProp("isPaused") === true,
      "data-pz-play-label": textOf(this, "playLabel"),
      "data-pz-position-label": textOf(this, "positionLabel"),
      "data-pz-dot-label": textOf(this, "dotLabel"),
    };
    return el("section", attributes, this.#bar(viewportId), this.#viewport(viewportId, slides), this.#nav(viewportId, slides.length));
  }

  #applyInPlace(root, name) {
    const value = name === "interval" ? numberOf(this, name) : textOf(this, name);
    if (value === null) root.removeAttribute(IN_PLACE_ATTRIBUTES[name]);
    else root.setAttribute(IN_PLACE_ATTRIBUTES[name], String(value));
  }

  update(name) {
    const root = this.querySelector(":scope > .pz-carousel");
    if (!root) return false;
    if (name === "value") {
      this.#restingIndex = null;
      setCarouselIndex(root, numberOf(this, "value") ?? 0);
    } else if (name === "isPaused") setCarouselPaused(root, this.getProp("isPaused") === true);
    else if (name in IN_PLACE_ATTRIBUTES) this.#applyInPlace(root, name);
    else return false;
    return true;
  }
}

define("pz-carousel", Carousel);
