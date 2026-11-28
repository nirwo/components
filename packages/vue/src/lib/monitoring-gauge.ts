import type { MonitorStatus, MonitorThresholds } from "../types/monitoring";

/** Dial geometry in viewBox units, the same as React. */
export const GAUGE_CENTRE_X = 50;
export const GAUGE_CENTRE_Y = 52;
export const GAUGE_RADIUS = 40;
export const GAUGE_BAND_RADIUS = 47;
/** The dial runs from 8 o'clock to 4 o'clock: 240 degrees. */
export const GAUGE_SWEEP_DEGREES = 240;
export const GAUGE_START_DEGREES = -GAUGE_SWEEP_DEGREES / 2;
export const GAUGE_PATH_LENGTH = 100;

const HALF_TURN_DEGREES = 180;
const COORDINATE_DIGITS = 2;

function pointAt(fraction: number, radius: number) {
  const radians = ((GAUGE_START_DEGREES + GAUGE_SWEEP_DEGREES * fraction) * Math.PI) / HALF_TURN_DEGREES;
  return { x: GAUGE_CENTRE_X + radius * Math.sin(radians), y: GAUGE_CENTRE_Y - radius * Math.cos(radians) };
}

/** An arc along the dial between two fractions of its sweep. */
export function arcPath(from: number, to: number, radius: number): string {
  const start = pointAt(from, radius);
  const end = pointAt(to, radius);
  const isLarge = (to - from) * GAUGE_SWEEP_DEGREES > HALF_TURN_DEGREES ? 1 : 0;
  const startText = `${start.x.toFixed(COORDINATE_DIGITS)} ${start.y.toFixed(COORDINATE_DIGITS)}`;
  const endText = `${end.x.toFixed(COORDINATE_DIGITS)} ${end.y.toFixed(COORDINATE_DIGITS)}`;
  return `M${startText} A${radius} ${radius} 0 ${isLarge} 1 ${endText}`;
}

export interface GaugeBand {
  status: MonitorStatus;
  from: number;
  to: number;
}

/** Warning and danger stretches of the dial, as fractions of its sweep. */
export function bandsFor(thresholds: MonitorThresholds | undefined, toFraction: (reading: number) => number): GaugeBand[] {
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
