// Section elements, part 2: PricingTable and ComparisonTable.
import { define, el, uid } from "./base.js";
import {
  SectionElement,
  headingTag,
  ledeOf,
  listOf,
  mark,
  recommendedBadge,
  requireText,
  rich,
  subheadingTag,
} from "./sections-shared.js";

const BILLING_PERIODS = ["monthly", "yearly"];
const DEFAULT_BILLING = "monthly";
const DEFAULT_PERIOD_LABELS = { monthly: "per month", yearly: "per month, billed yearly" };
const DEFAULT_BILLING_LABELS = { billingLabel: "Billing", monthlyLabel: "Monthly", yearlyLabel: "Yearly" };
const DEFAULT_RECOMMENDED_LABEL = "Recommended";
const DEFAULT_INCLUDED_LABEL = "Included";
const DEFAULT_NOT_INCLUDED_LABEL = "Not included";
const DEFAULT_FEATURE_LABEL = "Feature";

/** The labels both plan components share, with React's defaults. */
function planLabels(host) {
  return {
    recommended: host.getProp("recommendedLabel") ?? DEFAULT_RECOMMENDED_LABEL,
    included: host.getProp("includedLabel") ?? DEFAULT_INCLUDED_LABEL,
    notIncluded: host.getProp("notIncludedLabel") ?? DEFAULT_NOT_INCLUDED_LABEL,
  };
}

function planFeature(feature, labels) {
  const isIncluded = Boolean(feature.isIncluded);
  const prefix = el("span", { class: "pz-sr" }, `${isIncluded ? labels.included : labels.notIncluded}: `);
  return el(
    "li",
    { class: "pz-pricing__feature", "data-included": String(isIncluded) },
    mark(isIncluded),
    el("span", {}, prefix, feature.label),
  );
}

/**
 * Plans side by side with a monthly or yearly billing choice. Each plan's call to action is the
 * authored child with slot="action-<plan id>".
 */
class PricingTable extends SectionElement {
  static props = {
    heading: "string",
    lede: "string",
    plans: "json",
    value: "string",
    defaultValue: "string",
    billingLabel: "string",
    monthlyLabel: "string",
    yearlyLabel: "string",
    yearlyNote: "string",
    periodLabels: "json",
    recommendedLabel: "string",
    includedLabel: "string",
    notIncludedLabel: "string",
    headingLevel: "number",
  };

  #billing = DEFAULT_BILLING;

  constructor() {
    super();
    // Keeps `value` on the host in step with the radios the behaviour module owns.
    this.addEventListener("pz:billingchange", (event) => {
      this.#billing = event.detail.value;
      this.value = event.detail.value;
    });
  }

  /** A `value` that already matches what is shown needs no new render. */
  update(name) {
    return name === "value" && this.getProp("value") === this.#billing;
  }

  render() {
    const heading = requireText(this, "heading");
    if (heading === null) return [];
    const titleId = uid("pz-pricing-title");
    const asked = this.getProp("value") ?? this.getProp("defaultValue");
    this.#billing = BILLING_PERIODS.includes(asked) ? asked : DEFAULT_BILLING;
    const periods = this.getProp("periodLabels") ?? {};
    const title = el(
      "div",
      {},
      el(headingTag(this), { id: titleId, class: "pz-section__title" }, heading),
      ledeOf(rich(this, "lede")),
    );
    return el(
      "section",
      {
        class: "pz-section pz-pricing",
        "aria-labelledby": titleId,
        "data-pz-period-monthly": periods.monthly,
        "data-pz-period-yearly": periods.yearly,
      },
      el("div", { class: "pz-pricing__head" }, title, this.#billingChoice()),
      this.#plans(),
    );
  }

  #billingChoice() {
    const name = uid("pz-pricing-billing");
    const options = BILLING_PERIODS.map((period) => {
      const label = this.getProp(`${period}Label`) ?? DEFAULT_BILLING_LABELS[`${period}Label`];
      const radio = el("input", { type: "radio", name, value: period, checked: period === this.#billing });
      return el("label", { class: "pz-seg__option" }, radio, label);
    });
    const style = `--pz-n:${BILLING_PERIODS.length};--pz-i:${BILLING_PERIODS.indexOf(this.#billing)}`;
    const thumb = el("span", { class: "pz-seg__thumb", "aria-hidden": "true" });
    const legend = el("legend", { class: "pz-label" }, this.getProp("billingLabel") ?? DEFAULT_BILLING_LABELS.billingLabel);
    const segmented = el("fieldset", { class: "pz-seg" }, legend, el("div", { class: "pz-seg__track", style }, thumb, options));
    const note = this.getProp("yearlyNote");
    return el("div", { class: "pz-pricing__billing" }, segmented, note && el("p", { class: "pz-pricing__saving" }, note));
  }

  #plans() {
    const plans = listOf(this, "plans");
    const columns = plans.map((plan, index) => this.#plan(plan, Boolean(plans[index - 1]?.isRecommended)));
    return el("ul", { class: "pz-pricing__plans", style: `--pz-n:${plans.length}` }, columns);
  }

  #plan(plan, isAfterRecommended) {
    const labels = planLabels(this);
    const top = el(
      "div",
      { class: "pz-pricing__top" },
      el(subheadingTag(this), { class: "pz-pricing__name" }, plan.name),
      plan.isRecommended && recommendedBadge(labels.recommended),
    );
    return el(
      "li",
      { class: "pz-pricing__plan", "data-recommended": Boolean(plan.isRecommended), "data-flush": isAfterRecommended },
      el("div", {}, top, plan.description && el("p", { class: "pz-pricing__about" }, plan.description)),
      this.#price(plan.price ?? {}),
      el("ul", { class: "pz-pricing__features" }, (plan.features ?? []).map((feature) => planFeature(feature, labels))),
      el("div", { class: "pz-pricing__action" }, this.slotted(`action-${plan.id}`)),
    );
  }

  #price(price) {
    const periods = { ...DEFAULT_PERIOD_LABELS, ...this.getProp("periodLabels") };
    const amount = el(
      "span",
      { class: "pz-pricing__amount", "data-pz-price-monthly": price.monthly, "data-pz-price-yearly": price.yearly },
      price[this.#billing],
    );
    const period = el("span", { class: "pz-pricing__period" }, periods[this.#billing]);
    return el("p", { class: "pz-pricing__price" }, amount, period);
  }
}

/** Feature-by-plan comparison as a real table that scrolls sideways when narrow. */
class ComparisonTable extends SectionElement {
  static props = {
    heading: "string",
    plans: "json",
    rows: "json",
    featureLabel: "string",
    recommendedLabel: "string",
    includedLabel: "string",
    notIncludedLabel: "string",
    headingLevel: "number",
  };

  render() {
    const heading = requireText(this, "heading");
    if (heading === null) return [];
    const titleId = uid("pz-plancompare-title");
    const plans = listOf(this, "plans");
    const table = el(
      "table",
      { class: "pz-plancompare__table", "aria-labelledby": titleId },
      el("thead", {}, this.#headerRow(plans)),
      el("tbody", {}, listOf(this, "rows").map((row) => this.#row(row, plans))),
    );
    // The scroll region is focusable so keyboard users can scroll it sideways.
    const scroll = el("div", { class: "pz-plancompare__scroll", role: "region", "aria-labelledby": titleId, tabindex: "0" }, table);
    return el(
      "section",
      { class: "pz-section pz-plancompare", "aria-labelledby": titleId },
      el(headingTag(this), { id: titleId, class: "pz-section__title" }, heading),
      scroll,
    );
  }

  #headerRow(plans) {
    const labels = planLabels(this);
    const featureLabel = this.getProp("featureLabel") ?? DEFAULT_FEATURE_LABEL;
    const corner = el("th", { scope: "col", class: "pz-plancompare__corner" }, el("span", { class: "pz-sr" }, featureLabel));
    const columns = plans.map((plan) =>
      el(
        "th",
        { scope: "col", class: "pz-plancompare__col", "data-recommended": Boolean(plan.isRecommended) },
        plan.isRecommended && el("span", { class: "pz-plancompare__flag" }, recommendedBadge(labels.recommended)),
        plan.name,
      ),
    );
    return el("tr", {}, corner, columns);
  }

  #row(row, plans) {
    const labels = planLabels(this);
    const cells = plans.map((plan) => {
      // A missing key means no, as in React.
      const value = row.values?.[plan.id] ?? false;
      const content =
        typeof value === "boolean"
          ? [mark(value), el("span", { class: "pz-sr" }, value ? labels.included : labels.notIncluded)]
          : String(value);
      return el("td", { class: "pz-plancompare__cell", "data-recommended": Boolean(plan.isRecommended) }, content);
    });
    return el("tr", {}, el("th", { scope: "row", class: "pz-plancompare__feature" }, row.feature), cells);
  }
}

define("pz-pricing-table", PricingTable);
define("pz-comparison-table", ComparisonTable);
