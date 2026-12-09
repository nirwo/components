/*
 * Monitoring models, part two: the dial, the chart and the service map.
 * Pure, like monitoring-2.js: the same numbers and words as the React components.
 */
import {
  areaPath,
  compareSeverity,
  isReading,
  linePath,
  scaleTrace,
  spanText,
  STATUS_LABEL,
  statusForValue,
  worstStatus,
} from "./monitoring-2.js";

const GAUGE = { centreX: 50, centreY: 52, radius: 40, bandRadius: 47, sweep: 240, pathLength: 100 };
const GAUGE_START = -GAUGE.sweep / 2;
const HALF_TURN_DEGREES = 180;
const PATH_DIGITS = 2;
const PERCENT = 100;

const SERIES_BOX = { width: 300, height: 120, padding: 6 };
const HEADROOM = 1.12;

const MAP_ROW_HEIGHT = 76;
const CENTRE = 0.5;

function pointAt(fraction, radius) {
  const radians = ((GAUGE_START + GAUGE.sweep * fraction) * Math.PI) / HALF_TURN_DEGREES;
  return { x: GAUGE.centreX + radius * Math.sin(radians), y: GAUGE.centreY - radius * Math.cos(radians) };
}

function arcPath(from, to, radius) {
  const start = pointAt(from, radius);
  const end = pointAt(to, radius);
  const isLarge = (to - from) * GAUGE.sweep > HALF_TURN_DEGREES ? 1 : 0;
  const at = (point) => `${point.x.toFixed(PATH_DIGITS)} ${point.y.toFixed(PATH_DIGITS)}`;
  return `M${at(start)} A${radius} ${radius} 0 ${isLarge} 1 ${at(end)}`;
}

function bandsFor(thresholds, toFraction) {
  if (!thresholds) return [];
  const warn = toFraction(thresholds.warn);
  const critical = toFraction(thresholds.critical);
  const bands =
    thresholds.direction === "below"
      ? [{ status: "critical", from: 0, to: critical }, { status: "warn", from: critical, to: warn }]
      : [{ status: "warn", from: warn, to: critical }, { status: "critical", from: critical, to: 1 }];
  return bands.filter((band) => band.to > band.from).map((band) => ({ status: band.status, d: arcPath(band.from, band.to, GAUGE.bandRadius) }));
}

/**
 * Everything a MetricGauge shows. `format` defaults to a rounded number, as in React.
 * @param {{ value: number, min?: number, max?: number, unit?: string, format?: (value: number) => string, thresholds?: import("./monitoring-2.js").MonitorThresholds }} props
 */
export function gaugeModel({ value, min = 0, max = 100, unit, format = (reading) => String(Math.round(reading)), thresholds }) {
  const low = isReading(min) ? min : 0;
  const high = isReading(max) && max > low ? max : low + 1;
  const span = high - low;
  const hasReading = isReading(value);
  const clamped = hasReading ? Math.min(Math.max(value, low), high) : low;
  const fraction = (clamped - low) / span;
  const toFraction = (reading) => Math.min(Math.max((reading - low) / span, 0), 1);
  const status = statusForValue(hasReading ? value : null, thresholds);
  const shown = hasReading ? format(value) : "—";
  return {
    status,
    turn: `${GAUGE_START + GAUGE.sweep * fraction}deg`,
    low,
    high,
    now: hasReading ? clamped : null,
    valueText: `${shown}${unit && hasReading ? ` ${unit}` : ""}, ${STATUS_LABEL[status].toLowerCase()}`,
    bands: bandsFor(thresholds, toFraction),
    track: arcPath(0, 1, GAUGE.radius),
    dash: `${(fraction * GAUGE.pathLength).toFixed(PATH_DIGITS)} ${GAUGE.pathLength}`,
    shown,
    unit: unit && hasReading ? unit : null,
    state: STATUS_LABEL[status],
  };
}

function runsAbove(values, limit) {
  const runs = [];
  values.forEach((value, index) => {
    if (value <= limit) return;
    const last = runs[runs.length - 1];
    if (last && last.to === index - 1) last.to = index;
    else runs.push({ from: index, to: index });
  });
  return runs;
}

function limitSentence({ limit, breachCount, runCount, total, stepMinutes }, withUnit) {
  if (limit === undefined) return "";
  if (breachCount === 0) return `Stayed under the ${withUnit(limit)} limit.`;
  if (stepMinutes) {
    const stretches = runCount === 1 ? "stretch" : "stretches";
    return `Over the ${withUnit(limit)} limit for ${spanText(breachCount * stepMinutes)}, in ${runCount} ${stretches}.`;
  }
  return `Over the ${withUnit(limit)} limit in ${breachCount} of ${total} readings.`;
}

function seriesScale(values, baseline, limit) {
  const extra = [...(baseline ?? []), limit ?? 0, 0];
  const low = Math.min(0, ...values, ...extra);
  const top = Math.max(...values, ...extra);
  return { low, high: top > low ? low + (top - low) * HEADROOM : low + 1 };
}

function breachRects(runs, stepX) {
  return runs.map((run) => {
    const x = Math.max(0, (run.from - CENTRE) * stepX);
    return { x, width: Math.min(SERIES_BOX.width, (run.to + CENTRE) * stepX) - x };
  });
}

/**
 * Everything a TimeSeries draws and says, or null when no reading is finite (React then renders
 * nothing). `tipAt(index)` gives the readout for one point.
 * @param {{ title: string, points: ReadonlyArray<{ label: string, value: number }>, baseline?: ReadonlyArray<number>, baselineLabel?: string, limit?: number, limitLabel?: string, unit?: string, format?: (value: number) => string, stepMinutes?: number }} props
 */
export function seriesModel(props) {
  const { title, baselineLabel = "earlier", limitLabel = "Limit", unit = "", format = String, stepMinutes } = props;
  const points = props.points.filter((point) => isReading(point.value));
  if (points.length === 0) return null;
  const limit = isReading(props.limit) ? props.limit : undefined;
  const baseline = props.baseline?.length === points.length && props.baseline.every(isReading) ? props.baseline : undefined;
  const values = points.map((point) => point.value);
  const domain = seriesScale(values, baseline, limit);
  const trace = scaleTrace(values, SERIES_BOX, domain);
  const stepX = values.length > 1 ? SERIES_BOX.width / (values.length - 1) : SERIES_BOX.width;
  const runs = limit === undefined ? [] : runsAbove(values, limit);
  const breachCount = runs.reduce((sum, run) => sum + run.to - run.from + 1, 0);
  const peak = points[values.indexOf(Math.max(...values))];
  const latest = points[points.length - 1];
  const withUnit = (value) => `${format(value)}${unit ? ` ${unit}` : ""}`;
  const breachText = limitSentence({ limit, breachCount, runCount: runs.length, total: values.length, stepMinutes }, withUnit);
  const story = `Peaked at ${withUnit(peak.value)} at ${peak.label}. ${breachText}`.trim();
  const end = trace.points[trace.points.length - 1];
  const limitY = limit === undefined ? null : trace.toY(limit);
  return {
    story,
    latestValue: withUnit(latest.value),
    latestAt: `at ${latest.label}`,
    plotLabel: `${title}. ${story} Latest ${withUnit(latest.value)} at ${latest.label}. Use the arrow keys to read each point.`,
    breaches: breachRects(runs, stepX),
    ghost: baseline ? linePath(scaleTrace(baseline, SERIES_BOX, domain).points) : null,
    area: areaPath(trace.points, SERIES_BOX.height),
    line: linePath(trace.points),
    limit: limitY === null ? null : { y: limitY, top: `${(limitY / SERIES_BOX.height) * PERCENT}%`, text: `${limitLabel} ${withUnit(limit)}` },
    dot: { start: `${(end.x / SERIES_BOX.width) * PERCENT}%`, top: `${(end.y / SERIES_BOX.height) * PERCENT}%`, isOver: limit !== undefined && latest.value > limit },
    axis: [points[0].label, points[Math.floor((points.length - 1) / 2)].label, latest.label],
    legend: baseline || runs.length ? { ghost: baseline ? baselineLabel : null, hasBreach: runs.length > 0 } : null,
    count: points.length,
    tipAt: (index) => seriesTip({ points, trace, baseline, baselineLabel, withUnit }, index),
  };
}

function seriesTip({ points, trace, baseline, baselineLabel, withUnit }, index) {
  const shown = points[index];
  const at = trace.points[index];
  if (!shown || !at) return null;
  return {
    x: at.x,
    side: at.x > SERIES_BOX.width / 2 ? "start" : "end",
    start: `${(at.x / SERIES_BOX.width) * PERCENT}%`,
    value: withUnit(shown.value),
    at: ` at ${shown.label}`,
    baseline: baseline ? ` · ${baselineLabel} ${withUnit(baseline[index])}` : null,
    spoken: `${withUnit(shown.value)} at ${shown.label}`,
  };
}

function callersOf(id, links) {
  const found = new Set();
  const queue = [id];
  while (queue.length) {
    const current = queue.shift();
    for (const link of links) {
      if (link.to === current && !found.has(link.from)) {
        found.add(link.from);
        queue.push(link.from);
      }
    }
  }
  return found;
}

function layout(nodes) {
  const columnCount = Math.max(1, ...nodes.map((node) => node.column + 1));
  const columns = Array.from({ length: columnCount }, (_, column) => nodes.filter((node) => node.column === column));
  const position = new Map();
  columns.forEach((column, columnIndex) =>
    column.forEach((node, rowIndex) =>
      position.set(node.id, { x: ((columnIndex + CENTRE) / columnCount) * PERCENT, y: ((rowIndex + CENTRE) / column.length) * PERCENT }),
    ),
  );
  return { columnCount, rowCount: Math.max(1, ...columns.map((column) => column.length)), position };
}

function mapStory(nodes, links, name) {
  const failing = nodes.filter((node) => node.status === "critical" || node.status === "warn").sort((a, b) => compareSeverity(a.status, b.status));
  const isFailing = (id) => failing.some((node) => node.id === id);
  const root = failing.find((node) => !links.some((link) => link.from === node.id && isFailing(link.to))) ?? failing[0];
  if (!root) return `All ${nodes.length} services healthy.`;
  const reach = [...callersOf(root.id, links)].map(name);
  return `${root.label} is ${STATUS_LABEL[root.status].toLowerCase()}${reach.length ? `, affecting ${reach.join(", ")}` : ""}.`;
}

function mapLinks(links, position, byId) {
  return links.flatMap((link, index) => {
    const start = position.get(link.from);
    const end = position.get(link.to);
    if (!start || !end) return [];
    const bend = (start.x + end.x) / 2;
    const d = `M${start.x} ${start.y} C${bend} ${start.y}, ${bend} ${end.y}, ${end.x} ${end.y}`;
    return [{ from: link.from, to: link.to, index, d, status: byId.get(link.to)?.status ?? "unknown" }];
  });
}

/**
 * Everything a ServiceMap draws and says.
 * @param {{ nodes: ReadonlyArray<{ id: string, label: string, status: import("./monitoring-2.js").MonitorStatus, column: number, metric?: string }>, links: ReadonlyArray<{ from: string, to: string }> }} props
 */
export function mapModel({ nodes: rawNodes, links }) {
  const nodes = rawNodes.map((node) => ({ ...node, column: Number.isFinite(node.column) && node.column > 0 ? Math.floor(node.column) : 0 }));
  const { columnCount, rowCount, position } = layout(nodes);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const name = (id) => byId.get(id)?.label ?? id;
  return {
    overall: worstStatus(nodes.map((node) => node.status)),
    story: mapStory(nodes, links, name),
    height: `${rowCount * MAP_ROW_HEIGHT}px`,
    columns: columnCount,
    links: mapLinks(links, position, byId),
    nodes: nodes.map((node, index) => {
      const at = position.get(node.id) ?? { x: PERCENT * CENTRE, y: PERCENT * CENTRE };
      const dependsOn = links.filter((link) => link.from === node.id).map((link) => name(link.to));
      return { ...node, index, start: `${at.x}%`, top: `${at.y}%`, calls: dependsOn.length ? `, calls ${dependsOn.join(", ")}` : null };
    }),
  };
}

