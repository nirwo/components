// Section elements, part 1: Hero, FeatureGrid, TestimonialWall, FaqSection, CtaBand.
// Entry for the group; the rest live in sections-2.js and sections-3.js.
import "./sections-2.js";
import "./sections-3.js";

import { contentOf, define, el, uid } from "./base.js";
import {
  SectionElement,
  carriers,
  headingTag,
  ledeOf,
  listOf,
  requireText,
  rich,
  splitCarrier,
  subheadingTag,
} from "./sections-shared.js";

const DEFAULT_MEDIA_POSITION = "end";
const MEDIA_POSITIONS = ["start", "end"];
const WIDE_COLUMNS = 2;

/** Opening section of a page: headline, first actions, and something to look at. */
class Hero extends SectionElement {
  static props = {
    headline: "string",
    lede: "string",
    note: "string",
    mediaPosition: "string",
    headingLevel: "number",
  };

  render() {
    const headline = requireText(this, "headline");
    if (headline === null) return [];
    const titleId = uid("pz-hero-title");
    const actions = [...this.slotted("primary-action"), ...this.slotted("secondary-action")];
    const note = rich(this, "note");
    const text = el(
      "div",
      { class: "pz-hero__text" },
      el(headingTag(this), { id: titleId, class: "pz-section__title pz-hero__title" }, headline),
      ledeOf(rich(this, "lede")),
      actions.length > 0 && el("div", { class: "pz-hero__actions" }, actions),
      note && el("p", { class: "pz-hero__note" }, note),
    );
    const layout = el("div", { class: "pz-hero__layout" }, text, this.#media());
    return el("section", { class: "pz-section pz-hero", "aria-labelledby": titleId }, layout);
  }

  #media() {
    if (!this.hasSlotted("media")) return null;
    const asked = this.getProp("mediaPosition");
    const position = MEDIA_POSITIONS.includes(asked) ? asked : DEFAULT_MEDIA_POSITION;
    const screen = el("div", { class: "pz-hero__screen" }, this.slotted("media"));
    return el("div", { class: "pz-hero__media", "data-position": position }, screen);
  }
}

/** What the product does: one leading feature set large, the rest as a ruled list beside it. */
class FeatureGrid extends SectionElement {
  static props = { heading: "string", lede: "string", features: "json", headingLevel: "number" };

  render() {
    const heading = requireText(this, "heading");
    if (heading === null) return [];
    const titleId = uid("pz-features-title");
    const features = this.#features();
    const rest = Math.max(1, features.length - 1);
    const style = `--pz-rest:${rest};--pz-rest-half:${Math.ceil(rest / WIDE_COLUMNS)}`;
    return el(
      "section",
      { class: "pz-section pz-features", "aria-labelledby": titleId },
      el(headingTag(this), { id: titleId, class: "pz-section__title" }, heading),
      ledeOf(rich(this, "lede")),
      el("ul", { class: "pz-features__list", style }, features.map((feature, index) => this.#item(feature, index))),
    );
  }

  /** The `features` list when set, otherwise one feature per <pz-feature> child. */
  #features() {
    const listed = listOf(this, "features");
    if (listed.length > 0) return listed.map((feature) => ({ title: feature.title, body: feature.body, icon: [] }));
    return carriers(this, "pz-feature").map((carrier) => {
      const { slot, rest } = splitCarrier(carrier, "icon");
      return { title: carrier.getAttribute("title") ?? "", body: rest, icon: slot };
    });
  }

  #item(feature, index) {
    return el(
      "li",
      { class: "pz-features__item", "data-lead": index === 0 },
      feature.icon.length > 0 && el("span", { class: "pz-features__icon" }, feature.icon),
      el(
        "div",
        { class: "pz-features__text" },
        el(subheadingTag(this), { class: "pz-features__name" }, feature.title),
        el("p", { class: "pz-features__body" }, feature.body),
      ),
    );
  }
}

/** What customers say, in columns of uneven height, with the featured quotes first. */
class TestimonialWall extends SectionElement {
  static props = { heading: "string", lede: "string", testimonials: "json", headingLevel: "number" };

  render() {
    const heading = requireText(this, "heading");
    if (heading === null) return [];
    const titleId = uid("pz-quotes-title");
    const testimonials = this.#testimonials();
    const ordered = [
      ...testimonials.filter((testimonial) => testimonial.isFeatured),
      ...testimonials.filter((testimonial) => !testimonial.isFeatured),
    ];
    return el(
      "section",
      { class: "pz-section pz-quotes", "aria-labelledby": titleId },
      el(headingTag(this), { id: titleId, class: "pz-section__title" }, heading),
      ledeOf(rich(this, "lede")),
      el("div", { class: "pz-quotes__wall" }, ordered.map(quoteFigure)),
    );
  }

  /** The `testimonials` list when set, otherwise one quote per <pz-testimonial> child. */
  #testimonials() {
    const listed = listOf(this, "testimonials");
    if (listed.length > 0) return listed.map((testimonial) => ({ ...testimonial, avatar: [] }));
    return carriers(this, "pz-testimonial").map((carrier) => {
      const { slot, rest } = splitCarrier(carrier, "avatar");
      return {
        quote: rest,
        avatar: slot,
        name: carrier.getAttribute("name") ?? "",
        role: carrier.getAttribute("role"),
        isFeatured: carrier.hasAttribute("is-featured"),
      };
    });
  }
}

function quoteFigure(testimonial) {
  const byline = el(
    "span",
    {},
    el("span", { class: "pz-quotes__name", dir: "auto" }, testimonial.name),
    testimonial.role && el("span", { class: "pz-quotes__role" }, testimonial.role),
  );
  return el(
    "figure",
    { class: "pz-quotes__item", "data-featured": Boolean(testimonial.isFeatured) },
    el("blockquote", { class: "pz-quotes__quote", dir: "auto" }, testimonial.quote),
    el("figcaption", { class: "pz-quotes__by" }, testimonial.avatar, byline),
  );
}

/** Common questions with answers that open in place, on native details and summary. */
class FaqSection extends SectionElement {
  static props = {
    heading: "string",
    lede: "string",
    items: "json",
    isExclusive: "boolean",
    headingLevel: "number",
  };

  render() {
    const heading = requireText(this, "heading");
    if (heading === null) return [];
    const titleId = uid("pz-faq-title");
    // Details that share a name close each other; that is the whole of "exclusive".
    const groupName = this.getProp("isExclusive") ? uid("pz-faq-group") : null;
    const head = el(
      "div",
      {},
      el(headingTag(this), { id: titleId, class: "pz-section__title" }, heading),
      ledeOf(rich(this, "lede")),
    );
    const list = el("div", { class: "pz-faq__list" }, this.#questions().map((item) => this.#item(item, groupName)));
    const layout = el("div", { class: "pz-faq__layout" }, head, list);
    return el("section", { class: "pz-section pz-faq", "aria-labelledby": titleId }, layout);
  }

  /** The `items` list when set, otherwise one question per <pz-faq-item> child. */
  #questions() {
    const listed = listOf(this, "items");
    if (listed.length > 0) return listed.map((item) => ({ ...item, isOpen: false }));
    return carriers(this, "pz-faq-item").map((carrier) => ({
      question: carrier.getAttribute("question") ?? "",
      answer: contentOf(carrier),
      isOpen: carrier.hasAttribute("open"),
    }));
  }

  #item(item, groupName) {
    const summary = el(
      "summary",
      { class: "pz-faq__question" },
      el(subheadingTag(this), { class: "pz-faq__heading", dir: "auto" }, item.question),
      el("span", { class: "pz-faq__sign", "aria-hidden": "true" }),
    );
    const answer = el("div", { class: "pz-faq__answer", dir: "auto" }, item.answer);
    return el("details", { class: "pz-faq__item", name: groupName, open: item.isOpen }, summary, answer);
  }
}

/** Closing call to action on a band of the primary colour. Use once, near the end of a page. */
class CtaBand extends SectionElement {
  static props = { headline: "string", body: "string", headingLevel: "number" };

  render() {
    const headline = requireText(this, "headline");
    if (headline === null) return [];
    const titleId = uid("pz-cta-title");
    const head = el(
      "div",
      {},
      el(headingTag(this), { id: titleId, class: "pz-section__title" }, headline),
      ledeOf(rich(this, "body")),
    );
    const actions = el("div", { class: "pz-cta__actions" }, this.slotted("actions"));
    const inner = el("div", { class: "pz-cta__inner" }, head, actions);
    return el("section", { class: "pz-section pz-cta", "aria-labelledby": titleId }, inner);
  }
}

define("pz-hero", Hero);
define("pz-feature-grid", FeatureGrid);
define("pz-testimonial-wall", TestimonialWall);
define("pz-faq-section", FaqSection);
define("pz-cta-band", CtaBand);
