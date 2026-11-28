/*
 * Monitoring maths and words, with no DOM: the same numbers and text the React components
 * compute, so a server (the Astro build) can render the markup and the browser can update it.
 * Every function here is pure. The `*Model` functions take what React takes as props.
 */

/** @typedef {"ok" | "warn" | "critical" | "unknown"} MonitorStatus */
/** @typedef {{ warn: number, critical: number, direction?: "above" | "below" }} MonitorThresholds */
/** @typedef {{ x: number, y: number }} TracePoint */

export const STATUS_LABEL = { ok: "Healthy", warn: "Degraded", critical: "Down", unknown: "No data" };
const RANK = { ok: 0, unknown: 1, warn: 2, critical: 3 };

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;
const CLOCK_DIGITS = 2;
const PATH_DIGITS = 2;
const PERCENT = 100;

const TILE_WIDTH = 100;
const TILE_HEIGHT = 30;
const TILE_PADDING_Y = 3;

const DEFAULT_METER_THRESHOLDS = { warn: 75, critical: 90 };

/**
 * True for a real, finite number. Readings that fail this are treated as missing.
 * @param {unknown} value
 * @returns {value is number}
 */
export function isReading(value) {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * The most severe status in the list; `ok` for an empty list.
 * @param {ReadonlyArray<MonitorStatus>} statuses
 * @returns {MonitorStatus}
 */
export function worstStatus(statuses) {
  return statuses.reduce((worst, status) => (RANK[status] > RANK[worst] ? status : worst), "ok");
}

/**
 * Sort comparator: most severe first, so a list leads with what needs attention.
 * @param {MonitorStatus} a
 * @param {MonitorStatus} b
 */
export function compareSeverity(a, b) {
  return RANK[b] - RANK[a];
}

/**
 * The status a reading has against its limits: `unknown` without a reading, `ok` without limits.
 * @param {number | null | undefined} value
 * @param {MonitorThresholds} [thresholds]
 * @returns {MonitorStatus}
 */
export function statusForValue(value, thresholds) {
  if (!isReading(value)) return "unknown";
  if (!thresholds) return "ok";
  const isBelow = thresholds.direction === "below";
  const breaches = (limit) => (isBelow ? value <= limit : value >= limit);
  if (breaches(thresholds.critical)) return "critical";
  if (breaches(thresholds.warn)) return "warn";
  return "ok";
}

/**
 * Minutes since midnight as "HH:MM", the same on server and client.
 * @param {number} minutes
 */
export function clockTime(minutes) {
  if (!Number.isFinite(minutes)) return "--:--";
  const wrapped = ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(wrapped / MINUTES_PER_HOUR);
  const pad = (part) => String(part).padStart(CLOCK_DIGITS, "0");
  return `${pad(hours)}:${pad(wrapped % MINUTES_PER_HOUR)}`;
}

/**
 * A length of time in words: "45 min", "2 h", "2 h 5 min".
 * @param {number} minutes
 */
export function spanText(minutes) {
  const whole = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  if (whole < MINUTES_PER_HOUR) return `${whole} min`;
  const hours = Math.floor(whole / MINUTES_PER_HOUR);
  const rest = whole % MINUTES_PER_HOUR;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/**
 * Places readings in a box: x evenly spread, y scaled between `low` and `high` inside the padding.
 * @param {ReadonlyArray<number>} values
 * @param {{ width: number, height: number, padding: number }} box
 * @param {{ low: number, high: number }} [domain] defaults to the lowest and highest value
 * @returns {{ points: TracePoint[], low: number, high: number, toY: (value: number) => number }}
 */
export function scaleTrace(values, box, domain) {
  const { width, height, padding } = box;
  const low = domain?.low ?? Math.min(...values);
  const high = domain?.high ?? Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? width / (values.length - 1) : 0;
  const toY = (value) => height - padding - ((value - low) / range) * (height - padding * 2);
  return { points: values.map((value, index) => ({ x: index * stepX, y: toY(value) })), low, high, toY };
}

/**
 * The `d` of a line through the points.
 * @param {ReadonlyArray<TracePoint>} points
 */
export function linePath(points) {
  return points
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(PATH_DIGITS)} ${point.y.toFixed(PATH_DIGITS)}`)
    .join(" ");
}

/**
 * The `d` of the area between the line and `floor`.
 * @param {ReadonlyArray<TracePoint>} points
 * @param {number} floor
 */
export function areaPath(points, floor) {
  if (points.length === 0) return "";
  const last = points[points.length - 1];
  return `${linePath(points)} L${last.x.toFixed(PATH_DIGITS)} ${floor} L${points[0].x.toFixed(PATH_DIGITS)} ${floor} Z`;
}

/**
 * What a StatusGlyph shows, from its props.
 * @param {{ status: MonitorStatus, label?: string, isLabelShown?: boolean, isPulsing?: boolean }} props
 */
export function glyphModel({ status, label, isLabelShown = false, isPulsing = true }) {
  return { status, words: label ?? STATUS_LABEL[status], isLabelShown, isPulsing };
}

/**
 * @param {ReadonlyArray<{ name: string, status: MonitorStatus }>} services
 * @param {MonitorStatus} overall
 */
function writeHeadline(services, overall) {
  if (services.length === 0) return "Nothing is being monitored yet";
  const down = services.filter((service) => service.status === "critical");
  const degraded = services.filter((service) => service.status === "warn");
  if (overall === "ok") return "All systems operational";
  if (down.length === 1 && degraded.length === 0) return `${down[0].name} is down`;
  if (down.length > 0) return `${down.length + degraded.length} of ${services.length} services need attention`;
  if (degraded.length === 1) return `${degraded[0].name} is degraded`;
  if (degraded.length > 0) return `${degraded.length} of ${services.length} services degraded`;
  return "Some services are not reporting";
}

/**
 * Everything a StatusHeadline shows.
 * @param {{ services: ReadonlyArray<{ id: string, name: string, status: MonitorStatus }>, headline?: string, updatedText?: string }} props
 */
export function headlineModel({ services, headline, updatedText }) {
  const overall = worstStatus(services.map((service) => service.status));
  const affected = services
    .filter((service) => service.status !== "ok")
    .sort((a, b) => compareSeverity(a.status, b.status));
  return {
    overall,
    glyphLabel: `Overall: ${STATUS_LABEL[overall]}`,
    title: headline ?? writeHeadline(services, overall),
    updatedText: updatedText || null,
    affected,
    dots: services.map((service) => ({ ...service, title: `${service.name}: ${STATUS_LABEL[service.status]}` })),
  };
}

/**
 * Everything a HealthTile shows below its name.
 * @param {{ value: number | null, unit?: string, format?: (value: number) => string, history?: ReadonlyArray<number>, thresholds?: MonitorThresholds, status?: MonitorStatus, note?: string }} props
 */
export function tileModel({ value, unit, format = String, history, thresholds, status, note }) {
  const reading = isReading(value) ? value : null;
  const readings = (history ?? []).filter(isReading);
  const trace = readings.length > 1 ? scaleTrace(readings, { width: TILE_WIDTH, height: TILE_HEIGHT, padding: TILE_PADDING_Y }) : null;
  const last = trace?.points[trace.points.length - 1];
  return {
    status: status ?? statusForValue(reading, thresholds),
    figure: reading === null ? "—" : format(reading),
    unitText: unit && reading !== null ? ` ${unit}` : null,
    note: note || null,
    trace: last
      ? {
          viewBox: `0 0 ${TILE_WIDTH} ${TILE_HEIGHT}`,
          area: areaPath(trace.points, TILE_HEIGHT),
          line: linePath(trace.points),
          dotStart: `${last.x}%`,
          dotTop: `${(last.y / TILE_HEIGHT) * PERCENT}%`,
        }
      : null,
  };
}

/**
 * Everything a ResourceMeters panel shows below its title.
 * @param {{ lines: ReadonlyArray<{ id: string, label: string, used: number, capacity: number, unit?: string }>, thresholds?: MonitorThresholds, format?: (value: number) => string, isSortedByUse?: boolean }} props
 */
export function metersModel({ lines, thresholds = DEFAULT_METER_THRESHOLDS, format = String, isSortedByUse = false }) {
  const measured = lines.map((line) => {
    const isMeasured = isReading(line.used) && isReading(line.capacity) && line.capacity > 0;
    const percent = isMeasured ? Math.min(Math.max((line.used / line.capacity) * PERCENT, 0), PERCENT) : 0;
    const status = isMeasured ? statusForValue(percent, thresholds) : "unknown";
    const used = isReading(line.used) ? format(line.used) : "—";
    const capacity = isReading(line.capacity) ? format(line.capacity) : "—";
    const rounded = Math.round(percent);
    return {
      id: line.id,
      label: line.label,
      status,
      percentText: `${rounded}%`,
      rounded,
      amounts: ` ${used} / ${capacity}${line.unit ? ` ${line.unit}` : ""}`,
      valueText: `${rounded}% used, ${STATUS_LABEL[status].toLowerCase()}`,
      fill: percent / PERCENT,
      percent,
    };
  });
  if (isSortedByUse) measured.sort((a, b) => b.percent - a.percent);
  const tight = measured.filter((line) => line.status !== "ok").map((line) => line.label);
  return {
    warn: `${thresholds.warn}%`,
    critical: `${thresholds.critical}%`,
    note: tight.length ? `Running high: ${tight.join(", ")}` : "Everything has room to spare",
    lines: measured,
  };
}
