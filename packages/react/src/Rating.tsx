"use client";

import { useId, useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";

const DEFAULT_MAX = 5;
const STAR_PATH = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z";
const PERCENT = 100;

export type RatingProps = {
  label: string;
  /** Number of stars. */
  max?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Show a score, fractions included, instead of asking for one. */
  isReadOnly?: boolean;
  /** Form field name. Generated when omitted. */
  name?: string;
  className?: string;
};

function Star() {
  return (
    <svg className="pz-rating__icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={STAR_PATH} />
    </svg>
  );
}

const starWord = (count: number) => (count === 1 ? "star" : "stars");

function RatingDisplay({ label, max, score, className }: { label: string; max: number; score: number; className?: string }) {
  const stars = Array.from({ length: max }, (_, index) => <Star key={index} />);
  const vars = { "--pz-rating-fill": `${(score / max) * PERCENT}%` } as CSSProperties;

  return (
    <div className={cx("pz-rating", className)} data-readonly="">
      <span className="pz-sr">
        {label}: {score} out of {max} stars
      </span>
      <span className="pz-rating__stars" aria-hidden="true" style={vars}>
        {stars}
        <span className="pz-rating__fill">{stars}</span>
      </span>
      <span className="pz-rating__value" aria-hidden="true">
        {score}
      </span>
    </div>
  );
}

/** A 1 to N star score. Arrow keys change it; read-only mode displays an existing score. */
export function Rating({
  label,
  max = DEFAULT_MAX,
  value,
  defaultValue,
  onValueChange,
  isReadOnly = false,
  name,
  className,
}: RatingProps) {
  const autoName = useId();
  const [inner, setInner] = useState(defaultValue ?? 0);
  const current = Math.min(max, Math.max(0, value ?? inner));

  if (isReadOnly) return <RatingDisplay label={label} max={max} score={current} className={className} />;

  const choose = (next: number) => {
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <fieldset className={cx("pz-rating", className)}>
      <legend className="pz-label">{label}</legend>
      <div className="pz-rating__row">
        {Array.from({ length: max }, (_, index) => index + 1).map((count) => (
          <label key={count} className="pz-rating__star" data-filled={count <= current ? "" : undefined}>
            <input
              type="radio"
              className="pz-rating__input"
              name={name ?? autoName}
              value={count}
              checked={count === current}
              onChange={() => choose(count)}
            />
            <Star />
            <span className="pz-sr">
              {count} {starWord(count)}
            </span>
          </label>
        ))}
        <output className="pz-rating__value">{current > 0 ? `${current} of ${max}` : "Not rated yet"}</output>
      </div>
    </fieldset>
  );
}
