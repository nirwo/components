// Section elements, part 3: SiteFooter, StatBand, LogoRow and NewsletterForm.
import { define, el, uid } from "./base.js";
import { SectionElement, headingTag, listOf, requireText, rich } from "./sections-shared.js";

const DEFAULT_NEWSLETTER_LABEL = "Email address";
const DEFAULT_SUBMIT_LABEL = "Subscribe";

/** Page footer: brand, grouped links, and a bottom row for legal text. */
class SiteFooter extends SectionElement {
  static props = {
    brand: "string",
    description: "string",
    columns: "json",
    legal: "string",
    headingLevel: "number",
  };

  render() {
    const brand = rich(this, "brand");
    if (brand === null) {
      console.error('Prism: <pz-site-footer> needs a "brand" attribute or a slot="brand" child; nothing was rendered.', this);
      return [];
    }
    const description = rich(this, "description");
    const columns = listOf(this, "columns");
    const top = el(
      "div",
      { class: "pz-footer__top" },
      el("div", { class: "pz-footer__brand" }, brand, description && el("p", { class: "pz-footer__about" }, description)),
      el("div", { class: "pz-footer__columns", style: `--pz-n:${columns.length}` }, columns.map((column) => this.#column(column))),
    );
    return el("footer", { class: "pz-section pz-footer" }, top, this.#bottom());
  }

  /** One link group: a navigation landmark named by its heading. */
  #column(column) {
    const headingId = uid("pz-footer-heading");
    const links = (column.links ?? []).map((link) =>
      el("li", {}, el("a", { class: "pz-footer__link", href: link.href, "aria-current": link.isCurrent ? "page" : null }, link.label)),
    );
    return el(
      "nav",
      { "aria-labelledby": headingId },
      el(headingTag(this), { id: headingId, class: "pz-footer__heading" }, column.heading),
      el("ul", { class: "pz-footer__links" }, links),
    );
  }

  #bottom() {
    const legal = rich(this, "legal");
    if (!legal && !this.hasSlotted("meta")) return null;
    return el("div", { class: "pz-footer__bottom" }, legal && el("p", { class: "pz-footer__legal" }, legal), this.slotted("meta"));
  }
}

/** A few key numbers in a ruled row. Each number is read with its label. */
class StatBand extends SectionElement {
  static props = { stats: "json" };

  render() {
    const stats = listOf(this, "stats");
    // The label comes before the value in the markup so each number is read with its label.
    const items = stats.map((stat) =>
      el(
        "div",
        { class: "pz-stats__item" },
        el("dt", { class: "pz-stats__label" }, stat.label),
        el("dd", { class: "pz-stats__value" }, stat.value),
      ),
    );
    const list = el("dl", { class: "pz-stats__list", style: `--pz-n:${stats.length}` }, items);
    return el("div", { class: "pz-section pz-stats" }, list);
  }
}

/** A "used by" row: a caption and an evenly spaced list of names or logos. */
class LogoRow extends SectionElement {
  static props = { caption: "string", items: "json" };

  render() {
    const caption = requireText(this, "caption");
    if (caption === null) return [];
    const captionId = uid("pz-logos-caption");
    const items = this.#entries().map((entry) => el("li", { class: "pz-logos__item" }, entry));
    const layout = el(
      "div",
      { class: "pz-logos__layout" },
      el("p", { id: captionId, class: "pz-logos__caption" }, caption),
      el("ul", { class: "pz-logos__list", "aria-labelledby": captionId }, items),
    );
    return el("div", { class: "pz-section pz-logos" }, layout);
  }

  /** The `items` names when set, otherwise each child element (a logo with its own alt text). */
  #entries() {
    const names = listOf(this, "items");
    if (names.length > 0) return names.map(String);
    return this.slotted().filter((node) => node.nodeType === Node.ELEMENT_NODE);
  }
}

/**
 * Email capture with a consent line. The behaviour module validates the address and fires
 * `pz:subscribe`; the page's listener must call `event.detail.waitUntil(promise)`.
 */
class NewsletterForm extends SectionElement {
  static props = {
    label: "string",
    placeholder: "string",
    submitLabel: "string",
    pendingLabel: "string",
    hint: "string",
    successMessage: "string",
    errorMessage: "string",
    invalidMessage: "string",
  };

  render() {
    const hint = rich(this, "hint");
    const ids = { email: uid("pz-newsletter-email"), hint: uid("pz-newsletter-hint"), status: uid("pz-newsletter-status") };
    const form = el(
      "form",
      { class: "pz-newsletter__form", novalidate: true },
      el("label", { class: "pz-label", for: ids.email }, this.getProp("label") ?? DEFAULT_NEWSLETTER_LABEL),
      this.#row(ids, Boolean(hint)),
      hint && el("p", { id: ids.hint, class: "pz-hint" }, hint),
      // Kept childless: the status line's spacing depends on :empty.
      el("p", { id: ids.status, class: "pz-newsletter__status", role: "status", "data-state": "idle" }),
    );
    return el("div", { class: "pz-section pz-newsletter", ...this.#texts() }, form);
  }

  /** Optional texts the behaviour module reads from the section; unset ones keep its defaults. */
  #texts() {
    return {
      "data-pz-pending-label": this.getProp("pendingLabel"),
      "data-pz-success-message": this.getProp("successMessage"),
      "data-pz-error-message": this.getProp("errorMessage"),
      "data-pz-invalid-message": this.getProp("invalidMessage"),
    };
  }

  #row(ids, hasHint) {
    const input = el("input", {
      id: ids.email,
      class: "pz-field__input pz-newsletter__input",
      type: "email",
      name: "email",
      autocomplete: "email",
      dir: "auto",
      required: true,
      placeholder: this.getProp("placeholder"),
      "aria-describedby": hasHint ? `${ids.hint} ${ids.status}` : ids.status,
    });
    const submit = el(
      "button",
      { type: "submit", class: "pz-btn pz-newsletter__submit", "data-variant": "primary", "data-size": "md", "aria-disabled": "false" },
      this.getProp("submitLabel") ?? DEFAULT_SUBMIT_LABEL,
    );
    return el("div", { class: "pz-newsletter__row" }, input, submit);
  }
}

define("pz-site-footer", SiteFooter);
define("pz-stat-band", StatBand);
define("pz-logo-row", LogoRow);
define("pz-newsletter-form", NewsletterForm);
