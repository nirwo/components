// Copied from packages/react/src/BarChart.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties } from "react";

import { cx } from "./cx";

export type BarChartItem = {
  label: string;
  /** Zero or more. Negative values are drawn as zero. */
  value: number;
  /** Marks the bar for the period in progress. Use on one bar at most. */
  isCurrent?: boolean;
};

export type BarChartProps = {
  /** Names the chart, e.g. "Listens per episode". */
  label: string;
  data: ReadonlyArray<BarChartItem>;
  format?: (value: number) => string;
  /** Heading of the category column in the screen reader table. */
  categoryHeader?: string;
  /** Heading of the value column in the screen reader table. */
  valueHeader?: string;
  /** Text added to the current bar for screen readers. */
  currentLabel?: string;
  emptyMessage?: string;
  className?: string;
};

type BarTableProps = { caption: string; headers: [string, string]; rows: ReadonlyArray<[string, string]> };

function BarTable({ caption, headers, rows }: BarTableProps) {
  return (
    <div className="pz-sr">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{headers[0]}</th>
            <th scope="col">{headers[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Vertical bars for a small series, with a value on every bar and a table for screen readers. */
export function BarChart({
  label,
  data,
  format = String,
  categoryHeader = "Item",
  valueHeader = "Value",
  currentLabel = "current",
  emptyMessage = "No data yet.",
  className,
}: BarChartProps) {
  const peak = Math.max(0, ...data.map((item) => item.value)) || 1;
  const columns = { "--pz-n": data.length } as CSSProperties;

  return (
    <figure className={cx("pz-bars", className)}>
      <figcaption className="pz-label">{label}</figcaption>
      {data.length === 0 ? <p className="pz-hint">{emptyMessage}</p> : null}
      {data.length > 0 ? (
        <>
          <div className="pz-bars__plot" style={columns} aria-hidden="true">
            {data.map((item) => (
              <div key={item.label} className="pz-bars__col">
                <span className="pz-bars__value">{format(item.value)}</span>
                <span
                  className="pz-bars__bar"
                  data-current={item.isCurrent ? "" : undefined}
                  style={{ "--pz-v": Math.max(0, item.value) / peak } as CSSProperties}
                />
              </div>
            ))}
          </div>
          <div className="pz-bars__axis" style={columns} aria-hidden="true">
            {data.map((item) => (
              <span key={item.label} className="pz-bars__tick" data-current={item.isCurrent ? "" : undefined}>
                {item.label}
              </span>
            ))}
          </div>
          <BarTable
            caption={label}
            headers={[categoryHeader, valueHeader]}
            rows={data.map((item) => [item.isCurrent ? `${item.label} (${currentLabel})` : item.label, format(item.value)])}
          />
        </>
      ) : null}
    </figure>
  );
}
