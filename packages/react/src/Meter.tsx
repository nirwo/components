import { useId } from "react";

import { cx } from "./cx";

const HIGH_RATIO = 0.9;

export type MeterProps = {
  label: string;
  value: number;
  max?: number;
  /** Text for the reading, e.g. "412 of 500 MB". */
  valueText?: string;
  className?: string;
};

/** A reading against a known limit. Turns to the danger colour near the limit. */
export function Meter({ label, value, max = 100, valueText, className }: MeterProps) {
  const id = useId();
  const safeMax = max > 0 ? max : 1;
  const ratio = Math.min(1, Math.max(0, value / safeMax));
  const isHigh = ratio >= HIGH_RATIO;
  const reading = valueText ?? `${Math.round(ratio * 100)}%`;

  return (
    <div className={cx("pz-meter", className)} data-state={isHigh ? "high" : "ok"}>
      <div className="pz-meter__head">
        <span className="pz-label" id={id}>
          {label}
        </span>
        <span className="pz-meter__value">{isHigh ? `${reading}, nearly full` : reading}</span>
      </div>
      <div
        className="pz-meter__bar"
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(safeMax, Math.max(0, value))}
        aria-valuetext={reading}
      >
        <div className="pz-meter__fill" style={{ inlineSize: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}
