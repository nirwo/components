export type { HeadingLevel } from "../lib/heading";

/** One feature. Its icon is the slot named after `id`. */
export interface FeatureItem {
  /** Names the icon slot. Leave it out when the feature has no icon. */
  id?: string;
  title: string;
  body: string;
}

export type PricingBilling = "monthly" | "yearly";

export interface PricingFeature {
  label: string;
  isIncluded: boolean;
}

/** One plan. Its call to action is the slot named after `id`. */
export interface PricingPlan {
  id: string;
  name: string;
  description?: string;
  /** Formatted prices, e.g. { monthly: "$15", yearly: "$12" }. */
  price: Record<PricingBilling, string>;
  features: ReadonlyArray<PricingFeature>;
  /** Mark one plan only. */
  isRecommended?: boolean;
}

/** One quote. Its avatar (small portrait or initials) is the slot named after `id`. */
export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role?: string;
  /** Set the quote larger and place it first. Use on one quote. */
  isFeatured?: boolean;
}

/** One question. Pass `answer` as text, or give an `id` and fill the slot of that name for an answer with markup. */
export interface FaqItem {
  id?: string;
  question: string;
  answer?: string;
}

export interface FooterLink {
  label: string;
  href: string;
  isCurrent?: boolean;
}

export interface FooterColumn {
  heading: string;
  links: ReadonlyArray<FooterLink>;
}

export interface Stat {
  value: string;
  label: string;
}

export interface ComparisonPlan {
  id: string;
  name: string;
  isRecommended?: boolean;
}

export interface ComparisonRow {
  feature: string;
  /** Keyed by plan id. true or false draws a yes or no mark; a string is shown as written. A missing key means no. */
  values: Readonly<Record<string, boolean | string>>;
}
