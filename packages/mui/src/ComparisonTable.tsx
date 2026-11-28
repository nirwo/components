// Copied from packages/react/src/ComparisonTable.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useId } from "react";

import { Badge } from "./Badge";
import { cx } from "./cx";

export type ComparisonPlan = { id: string; name: string; isRecommended?: boolean };

export type ComparisonRow = {
  feature: string;
  /** Keyed by plan id. true or false draws a yes or no mark; a string is shown as written. A missing key means no. */
  values: Readonly<Record<string, boolean | string>>;
};

export type ComparisonTableProps = {
  heading: string;
  plans: ReadonlyArray<ComparisonPlan>;
  rows: ReadonlyArray<ComparisonRow>;
  /** Header for the first column. Read by screen readers only. */
  featureLabel?: string;
  recommendedLabel?: string;
  includedLabel?: string;
  notIncludedLabel?: string;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  className?: string;
};

type CellLabels = { included: string; notIncluded: string };

function CellValue({ value, labels }: { value: boolean | string; labels: CellLabels }) {
  if (typeof value === "string") return <>{value}</>;
  return (
    <>
      <span className="pz-mark" data-included={value} aria-hidden="true" />
      <span className="pz-sr">{value ? labels.included : labels.notIncluded}</span>
    </>
  );
}

/** Feature-by-plan comparison as a real table. It scrolls sideways when narrow and keeps the feature names in view. */
export function ComparisonTable({
  heading,
  plans,
  rows,
  featureLabel = "Feature",
  recommendedLabel = "Recommended",
  includedLabel = "Included",
  notIncludedLabel = "Not included",
  headingLevel = 2,
  className,
}: ComparisonTableProps) {
  const titleId = useId();
  const HeadingTag = `h${headingLevel}` as const;
  const labels = { included: includedLabel, notIncluded: notIncludedLabel };

  return (
    <section className={cx("pz-section", "pz-plancompare", className)} aria-labelledby={titleId}>
      <HeadingTag id={titleId} className="pz-section__title">
        {heading}
      </HeadingTag>
      <div className="pz-plancompare__scroll" role="region" aria-labelledby={titleId} tabIndex={0}>
        <table className="pz-plancompare__table" aria-labelledby={titleId}>
          <thead>
            <tr>
              <th scope="col" className="pz-plancompare__corner">
                <span className="pz-sr">{featureLabel}</span>
              </th>
              {plans.map((plan) => (
                <th key={plan.id} scope="col" className="pz-plancompare__col" data-recommended={plan.isRecommended ? "" : undefined}>
                  {plan.isRecommended ? (
                    <span className="pz-plancompare__flag">
                      <Badge tone="spark">{recommendedLabel}</Badge>
                    </span>
                  ) : null}
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature}>
                <th scope="row" className="pz-plancompare__feature">
                  {row.feature}
                </th>
                {plans.map((plan) => (
                  <td key={plan.id} className="pz-plancompare__cell" data-recommended={plan.isRecommended ? "" : undefined}>
                    <CellValue value={row.values[plan.id] ?? false} labels={labels} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
