// Copied from packages/react/src/MetricGauge.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import type { CSSProperties } from "react";

import { cx } from "./cx";
import { isReading, STATUS_LABEL, statusForValue } from "./monitoring/status";
import type { MonitorStatus, MonitorThresholds } from "./monitoring/status";

const CENTRE_X = 50;
const CENTRE_Y = 52;
const RADIUS = 40;
const BAND_RADIUS = 47;
/** The dial runs from 8 o'clock to 4 o'clock: 240 degrees. */
const SWEEP_DEGREES = 240;
const START_DEGREES = -SWEEP_DEGREES / 2;
const PATH_LENGTH = 100;

export type MetricGaugeProps = {
  /** What is measured, e.g. "CPU". Also the accessible name. */
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  format?: (value: number) => string;
  /** Draws the warning and danger bands on the dial and colours the reading. */
  thresholds?: MonitorThresholds;
  /** One line under the dial, e.g. "8 cores, 3 throttled". */
  note?: string;
  className?: string;
};

function pointAt(fraction: number, radius: number) {
  const radians = ((START_DEGREES + SWEEP_DEGREES * fraction) * Math.PI) / 180;
  return { x: CENTRE_X + radius * Math.sin(radians), y: CENTRE_Y - radius * Math.cos(radians) };
}

function arcPath(from: number, to: number, radius: number): string {
  const start = pointAt(from, radius);
  const end = pointAt(to, radius);
  const isLarge = (to - from) * SWEEP_DEGREES > 180 ? 1 : 0;
  return `M${start.x.toFixed(2)} ${start.y.toFixed(2)} A${radius} ${radius} 0 ${isLarge} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

type Band = { status: MonitorStatus; from: number; to: number };

/** Warning and danger stretches of the dial, as fractions of its sweep. */
function bandsFor(thresholds: MonitorThresholds | undefined, toFraction: (reading: number) => number): Band[] {
  if (!thresholds) return [];
  const warn = toFraction(thresholds.warn);
  const critical = toFraction(thresholds.critical);
  if (thresholds.direction === "below") {
    return [
      { status: "critical", from: 0, to: critical },
      { status: "warn", from: critical, to: warn },
    ];
  }
  return [
    { status: "warn", from: warn, to: critical },
    { status: "critical", from: critical, to: 1 },
  ];
}

/** A dial for one reading against its limits. The arc and needle swing to each new value. */
export function MetricGauge({
  label,
  value,
  min = 0,
  max = 100,
  unit,
  format = (reading) => String(Math.round(reading)),
  thresholds,
  note,
  className,
}: MetricGaugeProps) {
  const low = isReading(min) ? min : 0;
  const high = isReading(max) && max > low ? max : low + 1;
  const span = high - low;
  const hasReading = isReading(value);
  const clamped = hasReading ? Math.min(Math.max(value, low), high) : low;
  const fraction = (clamped - low) / span;
  const toFraction = (reading: number) => Math.min(Math.max((reading - low) / span, 0), 1);
  const status = statusForValue(hasReading ? value : null, thresholds);
  const bands = bandsFor(thresholds, toFraction);
  const shown = hasReading ? format(value) : "—";
  const text = `${shown}${unit && hasReading ? ` ${unit}` : ""}`;

  return (
    <figure
      className={cx("pz-gauge", className)}
      data-status={status}
      style={{ "--pz-gauge-turn": `${START_DEGREES + SWEEP_DEGREES * fraction}deg` } as CSSProperties}
    >
      <div
        className="pz-gauge__dial"
        role="meter"
        aria-label={label}
        aria-valuemin={low}
        aria-valuemax={high}
        aria-valuenow={hasReading ? clamped : undefined}
        aria-valuetext={`${text}, ${STATUS_LABEL[status].toLowerCase()}`}
      >
        <svg viewBox="0 0 100 82" aria-hidden="true" focusable="false">
          {bands
            .filter((band) => band.to > band.from)
            .map((band) => (
              <path key={band.status} className="pz-gauge__band" data-status={band.status} d={arcPath(band.from, band.to, BAND_RADIUS)} />
            ))}
          <path className="pz-gauge__track" d={arcPath(0, 1, RADIUS)} />
          <path
            className="pz-gauge__fill"
            d={arcPath(0, 1, RADIUS)}
            pathLength={PATH_LENGTH}
            style={{ strokeDasharray: `${(fraction * PATH_LENGTH).toFixed(2)} ${PATH_LENGTH}` }}
          />
          <g className="pz-gauge__needle">
            <line x1={CENTRE_X} y1={CENTRE_Y} x2={CENTRE_X} y2={CENTRE_Y - RADIUS + 9} />
            <circle cx={CENTRE_X} cy={CENTRE_Y} r={3.5} />
          </g>
        </svg>
        <div className="pz-gauge__readout" aria-hidden="true">
          <span className="pz-gauge__value">{shown}</span>
          {unit && hasReading ? <span className="pz-gauge__unit">{unit}</span> : null}
        </div>
      </div>
      <figcaption className="pz-gauge__caption">
        <span className="pz-label">{label}</span>
        <span className="pz-gauge__state">{STATUS_LABEL[status]}</span>
        {note ? <span className="pz-widget__note">{note}</span> : null}
      </figcaption>
    </figure>
  );
}
