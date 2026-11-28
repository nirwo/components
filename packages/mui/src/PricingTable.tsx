// Copied from packages/react/src/PricingTable.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { Badge } from "./Badge";
import { cx } from "./cx";
import { Segmented } from "./Segmented";

const MAX_HEADING_LEVEL = 6;
const DEFAULT_PERIOD_LABELS = { monthly: "per month", yearly: "per month, billed yearly" };

export type PricingBilling = "monthly" | "yearly";

export type PricingFeature = { label: string; isIncluded: boolean };

export type PricingPlan = {
  id: string;
  name: string;
  description?: string;
  /** Formatted prices, e.g. { monthly: "$15", yearly: "$12" }. */
  price: Record<PricingBilling, string>;
  features: ReadonlyArray<PricingFeature>;
  /** Call to action for this plan, usually a Button or a link styled as one. */
  action: ReactNode;
  /** Mark one plan only. */
  isRecommended?: boolean;
};

export type PricingTableProps = {
  heading: string;
  lede?: ReactNode;
  /** Two to four plans, cheapest first. */
  plans: ReadonlyArray<PricingPlan>;
  value?: PricingBilling;
  defaultValue?: PricingBilling;
  onValueChange?: (billing: PricingBilling) => void;
  billingLabel?: string;
  monthlyLabel?: string;
  yearlyLabel?: string;
  /** Short line under the billing choice, e.g. what yearly billing saves. */
  yearlyNote?: string;
  /** Text after each price, per billing period. */
  periodLabels?: Record<PricingBilling, string>;
  recommendedLabel?: string;
  includedLabel?: string;
  notIncludedLabel?: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

type PlanColumnProps = {
  plan: PricingPlan;
  amount: ReactNode;
  period: string;
  isAfterRecommended: boolean;
  labels: { recommended: string; included: string; notIncluded: string };
  NameTag: "h2" | "h3" | "h4" | "h5" | "h6";
};

function PlanColumn({ plan, amount, period, isAfterRecommended, labels, NameTag }: PlanColumnProps) {
  return (
    <li
      className="pz-pricing__plan"
      data-recommended={plan.isRecommended ? "" : undefined}
      data-flush={isAfterRecommended ? "" : undefined}
    >
      <div>
        <div className="pz-pricing__top">
          <NameTag className="pz-pricing__name">{plan.name}</NameTag>
          {plan.isRecommended ? <Badge tone="spark">{labels.recommended}</Badge> : null}
        </div>
        {plan.description ? <p className="pz-pricing__about">{plan.description}</p> : null}
      </div>
      <p className="pz-pricing__price">
        {amount}
        <span className="pz-pricing__period">{period}</span>
      </p>
      <ul className="pz-pricing__features">
        {plan.features.map((feature) => (
          <li key={feature.label} className="pz-pricing__feature" data-included={feature.isIncluded}>
            <span className="pz-mark" data-included={feature.isIncluded} aria-hidden="true" />
            <span>
              <span className="pz-sr">{feature.isIncluded ? labels.included : labels.notIncluded}: </span>
              {feature.label}
            </span>
          </li>
        ))}
      </ul>
      <div className="pz-pricing__action">{plan.action}</div>
    </li>
  );
}

/** Plans side by side with a monthly or yearly billing choice. The recommended plan carries the spark colour. */
export function PricingTable({
  heading,
  lede,
  plans,
  value,
  defaultValue = "monthly",
  onValueChange,
  billingLabel = "Billing",
  monthlyLabel = "Monthly",
  yearlyLabel = "Yearly",
  yearlyNote,
  periodLabels = DEFAULT_PERIOD_LABELS,
  recommendedLabel = "Recommended",
  includedLabel = "Included",
  notIncludedLabel = "Not included",
  headingLevel = 2,
  className,
}: PricingTableProps) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultValue);
  const [hasSwitched, setHasSwitched] = useState(false);
  const billing = value ?? inner;
  const HeadingTag = `h${headingLevel}` as const;
  const NameTag = `h${Math.min(headingLevel + 1, MAX_HEADING_LEVEL)}` as PlanColumnProps["NameTag"];
  const labels = { recommended: recommendedLabel, included: includedLabel, notIncluded: notIncludedLabel };

  const choose = (next: PricingBilling) => {
    setInner(next);
    setHasSwitched(true);
    onValueChange?.(next);
  };

  return (
    <section className={cx("pz-section", "pz-pricing", className)} aria-labelledby={titleId}>
      <div className="pz-pricing__head">
        <div>
          <HeadingTag id={titleId} className="pz-section__title">
            {heading}
          </HeadingTag>
          {lede ? <p className="pz-section__lede">{lede}</p> : null}
        </div>
        <div className="pz-pricing__billing">
          <Segmented
            label={billingLabel}
            options={[
              { value: "monthly", label: monthlyLabel },
              { value: "yearly", label: yearlyLabel },
            ]}
            value={billing}
            onValueChange={choose}
          />
          {yearlyNote ? <p className="pz-pricing__saving">{yearlyNote}</p> : null}
        </div>
      </div>
      <ul className="pz-pricing__plans" style={{ "--pz-n": plans.length } as CSSProperties}>
        {plans.map((plan, index) => (
          <PlanColumn
            key={plan.id}
            plan={plan}
            period={periodLabels[billing]}
            isAfterRecommended={Boolean(plans[index - 1]?.isRecommended)}
            labels={labels}
            NameTag={NameTag}
            amount={
              <span key={billing} className="pz-pricing__amount" data-pop={hasSwitched ? "" : undefined}>
                {plan.price[billing]}
              </span>
            }
          />
        ))}
      </ul>
    </section>
  );
}
