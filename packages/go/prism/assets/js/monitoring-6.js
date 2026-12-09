/*
 * Setters for MetricGauge and ResourceMeters. Like the others, they take the React props and
 * update the markup in place.
 */
import { requirePart } from "./core-3.js";
import { metersModel } from "./monitoring-2.js";
import { gaugeModel } from "./monitoring-3.js";
import { createGlyph, setStatusGlyph, setTitle, svgPart, syncChildren, syncOptional } from "./monitoring-5.js";
import { createPart, setText } from "./widgets-3.js";

function syncReadout(dial, model) {
  const readout = requirePart(dial, ".pz-gauge__readout");
  setText(requirePart(readout, ".pz-gauge__value"), model.shown);
  syncOptional({ host: readout, selector: ".pz-gauge__unit", place: (unit) => readout.append(unit) }, Boolean(model.unit), {
    create: () => createPart("span", "pz-gauge__unit"),
    update: (unit) => setText(unit, model.unit),
  });
}

/**
 * Moves a MetricGauge to a new reading, like new React props: the arc and needle glide (CSS), the
 * bands follow `thresholds`, and the meter's value and spoken text are rewritten. `note` is the
 * line under the dial; leave it out to remove it. `label` renames the dial; left out, it stays.
 * @param {HTMLElement} gauge the `.pz-gauge` element
 * @param {{ label?: string, value: number, min?: number, max?: number, unit?: string, format?: (value: number) => string, thresholds?: { warn: number, critical: number, direction?: "above" | "below" }, note?: string }} props
 */
export function setMetricGauge(gauge, props) {
  const model = gaugeModel(props);
  gauge.setAttribute("data-status", model.status);
  gauge.style.setProperty("--pz-gauge-turn", model.turn);
  const dial = requirePart(gauge, ".pz-gauge__dial");
  if (props.label !== undefined) {
    dial.setAttribute("aria-label", props.label);
    setText(requirePart(gauge, ".pz-gauge__caption > .pz-label"), props.label);
  }
  dial.setAttribute("aria-valuemin", String(model.low));
  dial.setAttribute("aria-valuemax", String(model.high));
  if (model.now === null) dial.removeAttribute("aria-valuenow");
  else dial.setAttribute("aria-valuenow", String(model.now));
  dial.setAttribute("aria-valuetext", model.valueText);
  const svg = requirePart(dial, "svg");
  const track = requirePart(svg, ".pz-gauge__track");
  track.setAttribute("d", model.track);
  syncChildren(svg, model.bands, {
    selector: ".pz-gauge__band",
    before: track,
    create: () => svgPart("path", { class: "pz-gauge__band" }),
    update: (band, { status, d }) => {
      band.setAttribute("data-status", status);
      band.setAttribute("d", d);
    },
  });
  const fill = requirePart(svg, ".pz-gauge__fill");
  fill.setAttribute("d", model.track);
  fill.style.strokeDasharray = model.dash;
  syncReadout(dial, model);
  const caption = requirePart(gauge, ".pz-gauge__caption");
  setText(requirePart(caption, ".pz-gauge__state"), model.state);
  syncOptional({ host: caption, selector: ".pz-widget__note", place: (note) => caption.append(note) }, Boolean(props.note), {
    create: () => createPart("span", "pz-widget__note"),
    update: (note) => setText(note, props.note),
  });
}

function createMeterLine() {
  const item = document.createElement("li");
  const meta = createPart("div", "pz-meters__meta");
  const label = createPart("span", "pz-meters__label");
  label.append(createGlyph());
  const value = createPart("span", "pz-meters__value");
  meta.append(label, value);
  const track = createPart("div", "pz-meters__track");
  track.setAttribute("role", "meter");
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");
  track.append(createPart("span", "pz-meters__fill"));
  item.append(meta, track);
  return item;
}

function updateMeterLine(item, line, index) {
  item.setAttribute("data-status", line.status);
  item.style.setProperty("--pz-index", String(index));
  const label = requirePart(item, ".pz-meters__label");
  const glyph = requirePart(label, ".pz-glyph");
  setStatusGlyph(glyph, { status: line.status, isPulsing: false });
  label.replaceChildren(glyph, line.label);
  requirePart(item, ".pz-meters__value").replaceChildren(line.percentText, createPart("span", "pz-widget__note", line.amounts));
  const track = requirePart(item, ".pz-meters__track");
  track.setAttribute("aria-label", line.label);
  track.setAttribute("aria-valuenow", String(line.rounded));
  track.setAttribute("aria-valuetext", line.valueText);
  requirePart(track, ".pz-meters__fill").style.setProperty("--pz-fill", String(line.fill));
}

/**
 * Updates a ResourceMeters panel, like new React props: each line's bar glides to its new fill
 * (CSS), rows are matched by `data-pz-id` (the line's `id`), and `isSortedByUse` puts the fullest
 * first. `thresholds` are percent of capacity (75 and 90 by default). `title` renames the panel.
 * @param {HTMLElement} meters the `.pz-meters` element
 * @param {{ title?: string, lines: ReadonlyArray<{ id: string, label: string, used: number, capacity: number, unit?: string }>, thresholds?: { warn: number, critical: number, direction?: "above" | "below" }, format?: (value: number) => string, isSortedByUse?: boolean }} props
 */
export function setResourceMeters(meters, props) {
  const model = metersModel(props);
  setTitle(meters, props.title);
  meters.style.setProperty("--pz-meter-warn", model.warn);
  meters.style.setProperty("--pz-meter-critical", model.critical);
  setText(requirePart(meters, ":scope > .pz-widget__note"), model.note);
  syncChildren(requirePart(meters, ".pz-meters__list"), model.lines, {
    selector: "li",
    keyOf: (line) => line.id,
    create: createMeterLine,
    update: (item, line) => updateMeterLine(item, line, model.lines.indexOf(line)),
  });
}
