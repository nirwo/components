import { each, emit } from "./ready.js";

const PRICE_ATTRIBUTE_PREFIX = "data-pz-price-";
const PERIOD_ATTRIBUTE_PREFIX = "data-pz-period-";
const DEFAULT_PERIOD_LABELS = { monthly: "per month", yearly: "per month, billed yearly" };
const BILLING_RADIO_SELECTOR = '.pz-pricing__billing input[type="radio"]';

const NEWSLETTER_PART_SELECTORS = {
  form: ".pz-newsletter__form",
  input: ".pz-newsletter__input",
  submit: ".pz-newsletter__submit",
  status: ".pz-newsletter__status",
};
const DEFAULT_PENDING_LABEL = "Subscribing…";
const DEFAULT_SUCCESS_MESSAGE = "You are subscribed. Check your inbox to confirm.";
const DEFAULT_ERROR_MESSAGE = "We could not subscribe you. Check your connection and try again.";
const DEFAULT_INVALID_MESSAGE = "Enter an email address like name@example.com.";

/**
 * @param {HTMLElement} pricing
 * @param {string} billing
 * @returns {string | null} the text after each price, or null to leave it as written
 */
function readPeriodLabel(pricing, billing) {
  const custom = pricing.getAttribute(PERIOD_ATTRIBUTE_PREFIX + billing);
  if (custom !== null) return custom;
  return Object.hasOwn(DEFAULT_PERIOD_LABELS, billing) ? DEFAULT_PERIOD_LABELS[billing] : null;
}

/**
 * @param {HTMLElement} amount
 * @param {string} billing
 * @param {boolean} shouldPop
 */
function showAmount(amount, billing, shouldPop) {
  const price = amount.getAttribute(PRICE_ATTRIBUTE_PREFIX + billing);
  if (price === null) {
    console.error(`Prism PricingTable: this price has no ${PRICE_ATTRIBUTE_PREFIX}${billing} attribute.`, amount);
    return;
  }
  if (!shouldPop) {
    amount.textContent = price;
    return;
  }
  // A fresh element restarts the pop animation, as React's remount of the keyed amount does.
  const fresh = /** @type {HTMLElement} */ (amount.cloneNode(false));
  fresh.textContent = price;
  fresh.setAttribute("data-pop", "");
  amount.replaceWith(fresh);
}

/**
 * @param {HTMLElement} pricing
 * @param {HTMLInputElement[]} radios
 * @param {boolean} shouldPop
 * @returns {string | null} the billing period now shown
 */
function showBilling(pricing, radios, shouldPop) {
  const index = radios.findIndex((radio) => radio.checked);
  if (index < 0) return null;
  const billing = radios[index].value;
  const track = /** @type {HTMLElement | null} */ (pricing.querySelector(".pz-pricing__billing .pz-seg__track"));
  track?.style.setProperty("--pz-i", String(index));
  for (const amount of pricing.querySelectorAll(".pz-pricing__amount")) {
    showAmount(/** @type {HTMLElement} */ (amount), billing, shouldPop);
  }
  const period = readPeriodLabel(pricing, billing);
  if (period !== null) {
    for (const label of pricing.querySelectorAll(".pz-pricing__period")) label.textContent = period;
  }
  return billing;
}

/** @param {HTMLElement} pricing */
function setupPricing(pricing) {
  const radios = /** @type {HTMLInputElement[]} */ ([...pricing.querySelectorAll(BILLING_RADIO_SELECTOR)]);
  if (radios.length === 0) {
    console.error("Prism PricingTable: no billing radios found inside .pz-pricing__billing.", pricing);
    return;
  }
  // Browsers restore radio state on reload, so the prices are matched to it before any choice is made.
  showBilling(pricing, radios, false);
  pricing.addEventListener("change", (event) => {
    if (!radios.includes(/** @type {HTMLInputElement} */ (event.target))) return;
    const billing = showBilling(pricing, radios, true);
    if (billing !== null) emit(pricing, "billingchange", { value: billing });
  });
}

/**
 * @param {HTMLElement} newsletter
 * @returns {Record<keyof typeof NEWSLETTER_PART_SELECTORS, HTMLElement> | null}
 */
function findNewsletterParts(newsletter) {
  const parts = {};
  for (const [name, selector] of Object.entries(NEWSLETTER_PART_SELECTORS)) {
    const part = newsletter.querySelector(selector);
    if (!part) {
      console.error(`Prism NewsletterForm: missing ${selector}; the form was not wired.`, newsletter);
      return null;
    }
    parts[name] = part;
  }
  return /** @type {Record<keyof typeof NEWSLETTER_PART_SELECTORS, HTMLElement>} */ (parts);
}

/**
 * @param {HTMLElement} newsletter
 * @param {HTMLElement} submit
 */
function readNewsletterTexts(newsletter, submit) {
  const { pzPendingLabel, pzSuccessMessage, pzErrorMessage, pzInvalidMessage } = newsletter.dataset;
  return {
    submitLabel: submit.textContent ?? "",
    pendingLabel: pzPendingLabel ?? DEFAULT_PENDING_LABEL,
    successMessage: pzSuccessMessage ?? DEFAULT_SUCCESS_MESSAGE,
    errorMessage: pzErrorMessage ?? DEFAULT_ERROR_MESSAGE,
    invalidMessage: pzInvalidMessage ?? DEFAULT_INVALID_MESSAGE,
  };
}

function createSuccessMark() {
  const mark = document.createElement("span");
  mark.className = "pz-mark";
  mark.setAttribute("data-included", "true");
  mark.setAttribute("aria-hidden", "true");
  return mark;
}

/**
 * Hands the address to the page through a `pz:subscribe` event and waits for whoever claims it.
 * @param {HTMLElement} newsletter
 * @param {string} email
 * @returns {Promise<unknown>}
 */
function requestSubscription(newsletter, email) {
  /** @type {Promise<unknown> | null} */
  let claim = null;
  const waitUntil = (/** @type {unknown} */ work) => {
    claim = Promise.resolve(work);
  };
  emit(newsletter, "subscribe", { email, waitUntil });
  if (claim) return claim;
  // Reporting success for an address nobody stored would be worse than showing the error.
  console.error("Prism NewsletterForm: no pz:subscribe listener called event.detail.waitUntil().", newsletter);
  return Promise.reject(new Error("The pz:subscribe event was not handled"));
}

/** @param {HTMLElement} newsletter */
function setupNewsletter(newsletter) {
  const parts = findNewsletterParts(newsletter);
  if (!parts) return;
  const input = /** @type {HTMLInputElement} */ (parts.input);
  const texts = readNewsletterTexts(newsletter, parts.submit);

  const show = (/** @type {string} */ state, /** @type {string} */ message) => {
    const isPending = state === "pending";
    if (state === "error") input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    parts.submit.setAttribute("aria-disabled", String(isPending));
    parts.submit.textContent = isPending ? texts.pendingLabel : texts.submitLabel;
    parts.status.dataset.state = state;
    // The status line must stay childless while it has nothing to say: its spacing hangs on :empty.
    parts.status.replaceChildren();
    if (state === "success") parts.status.append(createSuccessMark());
    if (message) parts.status.append(message);
  };
  const fail = (/** @type {string} */ message) => {
    show("error", message);
    input.focus();
  };

  parts.form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (parts.status.dataset.state === "pending") return;
    const email = input.value.trim();
    if (!email || !input.validity.valid) return fail(texts.invalidMessage);
    show("pending", "");
    try {
      await requestSubscription(newsletter, email);
      input.value = "";
      show("success", texts.successMessage);
    } catch {
      fail(texts.errorMessage);
    }
  });
}

/**
 * Wires the sections that need script: the PricingTable billing switch and the NewsletterForm.
 * The other sections (Hero, FeatureGrid, TestimonialWall, FaqSection, CtaBand, SiteFooter,
 * StatBand, LogoRow, ComparisonTable) are markup and CSS only.
 * @param {ParentNode} root
 */
export function init(root) {
  each(root, ".pz-pricing", setupPricing);
  each(root, ".pz-newsletter", setupNewsletter);
}
