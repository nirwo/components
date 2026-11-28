// Entry for the motion scroll family: <pz-scroll-progress>, <pz-parallax>, <pz-parallax-layer>
// and <pz-sticky-story> here, <pz-carousel> through the import below.
import { init } from "../../html/src/motion-scroll.js";

import { PrismElement, contentOf, define, el } from "./base.js";
import { ROOT_PROPS, isElement, isOn, numberOf, oneOf, reportMissing, rootAttributes, textOf } from "./motion-entrance-shared.js";
import "./motion-scroll-2.js";

const DEFAULT_PROGRESS_SIZE = 3;
const DEFAULT_DEPTH = 32;
const MAX_SPEED = 3;
const HEADING_LEVELS = [2, 3, 4];
const DEFAULT_HEADING_LEVEL = 3;
const STEP_TAG = "pz-story-step";
const MEDIA_SLOT = "media";
const TITLE_SLOT = "title";
const EYEBROW_SLOT = "eyebrow";
const STEP_SLOTS = [MEDIA_SLOT, TITLE_SLOT, EYEBROW_SLOT];
/** Props of the story that are one attribute on its section, changed without rendering again. */
const STORY_IN_PLACE = { label: "aria-label", mediaSide: "data-media-side" };

/**
 * Thin bar that fills as the page, or the nearest scrolling ancestor, is read. With `label` it
 * is a real progressbar; without, decoration hidden from assistive tech.
 */
class ScrollProgress extends PrismElement {
  static props = { ...ROOT_PROPS, source: "string", label: "string", size: "number" };
  static init = init;

  render() {
    const label = textOf(this, "label");
    const size = numberOf(this, "size") ?? DEFAULT_PROGRESS_SIZE;
    const semantics = label
      ? { role: "progressbar", "aria-label": label, "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0" }
      : { "aria-hidden": "true" };
    const attributes = {
      ...rootAttributes(this, "pz-scroll-progress", [`--pz-scroll-progress-size:${size}px`]),
      "data-source": oneOf(["page", "container"], this.getProp("source"), "page"),
      ...semantics,
    };
    const track = el("span", { class: "pz-scroll-progress__track" }, el("span", { class: "pz-scroll-progress__fill" }));
    return el("div", attributes, track);
  }
}

/**
 * Section whose layers drift at different speeds as it scrolls past. Its children, usually
 * <pz-parallax-layer> elements, stay in place inside it; size and paint it with `inner-style`.
 */
class Parallax extends PrismElement {
  static props = { ...ROOT_PROPS, depth: "number", isClipped: "string" };
  static init = init;

  render() {
    const depth = numberOf(this, "depth") ?? DEFAULT_DEPTH;
    const attributes = {
      ...rootAttributes(this, "pz-parallax", [`--pz-parallax-depth:${depth}px`]),
      "data-clipped": isOn(this, "isClipped"),
    };
    return el("div", attributes, this.slotted());
  }
}

/** One layer of a <pz-parallax>: `speed` 0 stays put, positive runs ahead, negative lags behind. */
class ParallaxLayer extends PrismElement {
  static props = { ...ROOT_PROPS, speed: "number", isDecorative: "boolean" };
  static init = init;

  render() {
    const speed = numberOf(this, "speed");
    if (speed === null) reportMissing(this, "speed");
    const clamped = Math.min(MAX_SPEED, Math.max(-MAX_SPEED, speed ?? 0));
    const isDecorative = this.getProp("isDecorative") === true;
    const attributes = {
      ...rootAttributes(this, "pz-parallax__layer", [`--pz-parallax-speed:${clamped}`]),
      "data-decorative": isDecorative,
      "aria-hidden": isDecorative ? "true" : null,
    };
    return el("div", attributes, this.slotted());
  }
}

/** Matches the children of a step that were authored for the named slot. */
function inSlot(name) {
  return (node) => isElement(node) && node.getAttribute("slot") === name;
}

function isBody(node) {
  return !isElement(node) || !STEP_SLOTS.includes(node.getAttribute("slot"));
}

/**
 * The eyebrow or the title of a step: the content of its `slot` child, which is on the page
 * before this script runs, or the attribute of the same name as a fallback.
 */
function stepPart(carrier, name) {
  const authored = contentOf(carrier).find(inSlot(name));
  if (authored) return contentOf(authored);
  const text = carrier.getAttribute(name);
  return text ? [text] : [];
}

/** The text half of a step: optional eyebrow, the title as a heading, and the carrier's content. */
function buildStepText(carrier, index, headingTag) {
  const eyebrow = stepPart(carrier, EYEBROW_SLOT);
  const title = stepPart(carrier, TITLE_SLOT);
  if (title.length === 0) console.error(`Prism: every <${STEP_TAG}> needs a slot="title" child.`, carrier);
  return el(
    "div",
    { class: "pz-sticky-story__text", "data-index": index },
    eyebrow.length > 0 ? el("p", { class: "pz-sticky-story__eyebrow" }, eyebrow) : null,
    title.length > 0 ? el(headingTag, { class: "pz-sticky-story__title" }, title) : null,
    el("div", { class: "pz-sticky-story__body" }, contentOf(carrier).filter(isBody)),
  );
}

/** One step from its <pz-story-step> carrier. The first step starts as the current one. */
function buildStep(carrier, index, headingTag) {
  const attributes = {
    class: "pz-sticky-story__step",
    "data-step": true,
    "data-active": index === 0,
    "data-pz-id": carrier.getAttribute("id"),
    style: `--pz-story-row:${index + 1}`,
  };
  const frame = el("div", { class: "pz-sticky-story__frame" }, contentOf(carrier).filter(inSlot(MEDIA_SLOT)));
  const media = el("div", { class: "pz-sticky-story__media" }, frame);
  return el("div", attributes, buildStepText(carrier, index, headingTag), media);
}

/**
 * Scrollytelling: the steps scroll past while the media of the current step stays pinned. Each
 * step is a <pz-story-step id> child holding `slot="eyebrow"`, `slot="title"` and `slot="media"`
 * children and, unslotted, its body text.
 */
class StickyStory extends PrismElement {
  static props = { ...ROOT_PROPS, label: "string", headingLevel: "number", mediaSide: "string" };
  static init = init;

  get #mediaSide() {
    return oneOf(["start", "end"], this.getProp("mediaSide"), "end");
  }

  render() {
    const label = textOf(this, "label");
    if (label === null) {
      reportMissing(this, "label");
      return this.slotted();
    }
    const steps = this.carriers(STEP_TAG);
    const headingTag = `h${oneOf(HEADING_LEVELS, numberOf(this, "headingLevel"), DEFAULT_HEADING_LEVEL)}`;
    const attributes = {
      ...rootAttributes(this, "pz-sticky-story", [`--pz-story-steps:${steps.length}`]),
      "aria-label": label,
      "data-media-side": this.#mediaSide,
    };
    const grid = el(
      "div",
      { class: "pz-sticky-story__grid" },
      steps.map((carrier, index) => buildStep(carrier, index, headingTag)),
    );
    return el("section", attributes, grid);
  }

  /** The label and the media side are applied in place, so the current step stays current. */
  update(name) {
    const root = this.querySelector(":scope > .pz-sticky-story");
    const value = name === "label" ? textOf(this, "label") : this.#mediaSide;
    if (!root || !(name in STORY_IN_PLACE)) return false;
    // A label taken away keeps the last one: the section must stay named.
    if (value === null) reportMissing(this, "label");
    else root.setAttribute(STORY_IN_PLACE[name], value);
    return true;
  }
}

define("pz-scroll-progress", ScrollProgress);
define("pz-parallax", Parallax);
define("pz-parallax-layer", ParallaxLayer);
define("pz-sticky-story", StickyStory);
