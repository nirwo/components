// Copied from packages/react/src/RevenueCard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useId, useState } from "react";

import { cx } from "./cx";
import { Segmented } from "./Segmented";
import { Surface } from "./Surface";

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 40;
const PADDING_Y = 3;
const MIN_POINTS = 2;
const PERCENT = 100;

export type RevenueRange = {
  value: string;
  /** Names the period, e.g. "30 days". Used on the switch and in "the previous 30 days". */
  label: string;
  amount: number;
  /** Total for the period before this one. 0 means there is nothing to compare with. */
  previousAmount: number;
  /** Readings across the period, oldest first. */
  series: ReadonlyArray<number>;
};

export type RevenueCardProps = {
  title: string;
  ranges: ReadonlyArray<RevenueRange>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  format?: (amount: number) => string;
  /** Visible label for the range switch. */
  rangeLabel?: string;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  emptyText?: string;
  className?: string;
};

function describeChange(range: RevenueRange) {
  if (range.previousAmount <= 0) return { direction: "flat", text: `Nothing to compare from the previous ${range.label}` };
  const percent = ((range.amount - range.previousAmount) / range.previousAmount) * PERCENT;
  const size = `${Math.abs(percent).toFixed(1)}%`;
  if (percent > 0) return { direction: "up", text: `Up ${size} on the previous ${range.label}` };
  if (percent < 0) return { direction: "down", text: `Down ${size} on the previous ${range.label}` };
  return { direction: "flat", text: `Level with the previous ${range.label}` };
}

function AreaChart({ series, summary, format }: { series: ReadonlyArray<number>; summary: string; format: (amount: number) => string }) {
  const low = Math.min(...series);
  const high = Math.max(...series);
  const span = high - low || 1;
  const stepX = VIEW_WIDTH / (series.length - 1);
  const yOf = (reading: number) => VIEW_HEIGHT - PADDING_Y - ((reading - low) / span) * (VIEW_HEIGHT - PADDING_Y * 2);
  const line = series.map((reading, index) => `${index ? "L" : "M"}${(index * stepX).toFixed(2)} ${yOf(reading).toFixed(2)}`).join(" ");

  return (
    <figure className="pz-revenue__chart">
      <div role="img" aria-label={`${summary} Lowest ${format(low)}, highest ${format(high)}.`}>
        {/* Keyed by its line, so a new period draws itself in. */}
        <svg key={line} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="pz-revenue__area" d={`${line} L${VIEW_WIDTH} ${VIEW_HEIGHT} L0 ${VIEW_HEIGHT} Z`} />
          <path className="pz-revenue__line" d={line} />
        </svg>
      </div>
      <figcaption className="pz-revenue__scale" aria-hidden="true">
        <span>Lowest {format(low)}</span>
        <span>Highest {format(high)}</span>
      </figcaption>
    </figure>
  );
}

/** Headline amount with its change on the previous period, a range switch and an area chart of the series. */
export function RevenueCard({
  title,
  ranges,
  value,
  defaultValue,
  onValueChange,
  format = String,
  rangeLabel = "Period",
  headingLevel = 3,
  emptyText = "No figures for this period yet.",
  className,
}: RevenueCardProps) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultValue ?? ranges[0]?.value);
  const range = ranges.find((candidate) => candidate.value === (value ?? inner)) ?? ranges[0];
  const Heading = `h${headingLevel}` as const;
  const change = range ? describeChange(range) : null;

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <Heading id={titleId} className="pz-widget__title">
        {title}
      </Heading>
      {range && change ? (
        <div aria-live="polite">
          <p className="pz-widget__figure">{format(range.amount)}</p>
          <p className="pz-trend" data-direction={change.direction}>
            {change.text}
          </p>
        </div>
      ) : null}
      {range && range.series.length >= MIN_POINTS ? (
        <AreaChart series={range.series} format={format} summary={`${title} across the last ${range.label}.`} />
      ) : (
        <p className="pz-widget__empty">{emptyText}</p>
      )}
      {range ? (
        <Segmented
          label={rangeLabel}
          options={ranges}
          value={range.value}
          onValueChange={(next) => {
            setInner(next);
            onValueChange?.(next);
          }}
        />
      ) : null}
    </Surface>
  );
}
