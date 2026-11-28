import { formatValue, requirePart } from "./core-3.js";
import { emit } from "./ready.js";

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 32;
const PADDING_Y = 3;
const PATH_DECIMALS = 2;
const PERCENT = 100;
const VALUE_SEPARATOR = ",";

/**
 * @typedef {object} Palette
 * @property {HTMLDialogElement} dialog
 * @property {HTMLInputElement} input
 * @property {HTMLElement} list
 * @property {HTMLElement[]} commands every command, in authored order
 * @property {HTMLElement[]} matches commands that fit the current query
 * @property {number} cursor
 */

/** @param {HTMLElement} element */
export function setupPalette(element) {
  const list = requirePart(element, ".pz-palette__list");
  if (!list.id) throw new Error("Prism: .pz-palette__list needs an id (option ids are derived from it).");
  const commands = /** @type {HTMLElement[]} */ ([...list.children]);
  /** @type {Palette} */
  const palette = {
    dialog: /** @type {HTMLDialogElement} */ (element),
    input: /** @type {HTMLInputElement} */ (requirePart(element, ".pz-palette__input")),
    list,
    commands,
    matches: commands,
    cursor: 0,
  };
  const resetQuery = () => {
    palette.input.value = "";
    filterPalette(palette);
  };
  palette.input.addEventListener("input", () => filterPalette(palette));
  palette.input.addEventListener("keydown", (event) => onPaletteKeyDown(palette, event));
  list.addEventListener("pointermove", (event) => {
    const index = palette.matches.indexOf(optionOf(event));
    if (index >= 0) markActive(palette, index);
  });
  list.addEventListener("click", (event) => runCommand(palette, optionOf(event)));
  element.addEventListener("close", resetQuery);
  resetQuery();
}

/** @param {Event} event */
function optionOf(event) {
  return /** @type {HTMLElement} */ (/** @type {Element} */ (event.target).closest(".pz-palette__option"));
}

/** @param {Palette} palette */
function filterPalette(palette) {
  const query = palette.input.value.trim();
  const needle = query.toLowerCase();
  palette.matches = palette.commands.filter((command) => labelOf(command).toLowerCase().includes(needle));
  palette.matches.forEach((command, index) => {
    command.id = `${palette.list.id}-${index}`;
  });
  palette.list.replaceChildren(...palette.matches);
  palette.list.hidden = palette.matches.length === 0;
  showEmptyNote(palette, query);
  markActive(palette, 0);
}

/**
 * The label is the option's own text, without the shortcut hint.
 * @param {HTMLElement} command
 */
function labelOf(command) {
  const hint = command.querySelector(".pz-palette__hint")?.textContent ?? "";
  const text = command.textContent ?? "";
  return hint ? text.slice(0, text.lastIndexOf(hint)) : text;
}

/**
 * @param {Palette} palette
 * @param {string} query
 */
function showEmptyNote(palette, query) {
  const existing = palette.dialog.querySelector(".pz-palette__empty");
  if (palette.matches.length > 0) {
    existing?.remove();
    return;
  }
  const note = existing ?? document.createElement("p");
  note.className = "pz-palette__empty";
  note.setAttribute("role", "status");
  note.textContent = `No command matches “${query}”. Try a shorter word.`;
  if (!existing) palette.dialog.append(note);
}

/**
 * @param {Palette} palette
 * @param {number} cursor
 */
function markActive(palette, cursor) {
  palette.cursor = cursor;
  palette.matches.forEach((command, index) => command.setAttribute("aria-selected", String(index === cursor)));
  const active = palette.matches[cursor];
  if (active) palette.input.setAttribute("aria-activedescendant", active.id);
  else palette.input.removeAttribute("aria-activedescendant");
}

/**
 * @param {Palette} palette
 * @param {KeyboardEvent} event
 */
function onPaletteKeyDown(palette, event) {
  if (event.key === "ArrowDown") movePaletteCursor(palette, 1);
  else if (event.key === "ArrowUp") movePaletteCursor(palette, -1);
  else if (event.key === "Enter") runCommand(palette, palette.matches[palette.cursor]);
  else return;
  event.preventDefault();
}

/**
 * @param {Palette} palette
 * @param {number} step
 */
function movePaletteCursor(palette, step) {
  const count = palette.matches.length;
  if (count === 0) return;
  markActive(palette, (palette.cursor + step + count) % count);
  palette.matches[palette.cursor].scrollIntoView({ block: "nearest" });
}

/**
 * @param {Palette} palette
 * @param {HTMLElement | null | undefined} command
 */
function runCommand(palette, command) {
  if (!command) return;
  emit(palette.dialog, "run", { id: command.dataset.pzId });
  palette.dialog.close();
}

/** @param {HTMLElement} chart a `.pz-spark-chart` carrying `data-pz-values` */
export function setupSparkline(chart) {
  const values = (chart.dataset.pzValues ?? "").split(VALUE_SEPARATOR).map((value) => Number(value.trim()));
  setSparklineValues(chart, values, (value) => formatValue(value, chart.dataset.pzFormat));
}

/**
 * Redraws a Sparkline from numbers, like new `values` props: line, fill, dot, latest reading
 * and the spoken summary.
 * @param {HTMLElement} chart the `.pz-spark-chart` element
 * @param {ReadonlyArray<number>} values at least one finite number, oldest first
 * @param {(value: number) => string} [format] turns a number into the text shown and announced
 */
export function setSparklineValues(chart, values, format = String) {
  if (values.length === 0 || !values.every(Number.isFinite)) {
    throw new TypeError(`Prism: a sparkline needs one or more finite numbers, got "${values.join(VALUE_SEPARATOR)}".`);
  }
  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? VIEW_WIDTH / (values.length - 1) : 0;
  const points = values.map((value, index) => ({
    x: index * stepX,
    y: VIEW_HEIGHT - PADDING_Y - ((value - low) / range) * (VIEW_HEIGHT - PADDING_Y * 2),
  }));
  const line = points
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(PATH_DECIMALS)} ${point.y.toFixed(PATH_DECIMALS)}`)
    .join(" ");
  const last = points[points.length - 1];
  const latest = format(values[values.length - 1]);
  const label = (requirePart(chart, ".pz-label").textContent ?? "").trim();

  requirePart(chart, "path:not(.pz-spark-chart__line)").setAttribute("d", `${line} L${VIEW_WIDTH} ${VIEW_HEIGHT} L0 ${VIEW_HEIGHT} Z`);
  requirePart(chart, ".pz-spark-chart__line").setAttribute("d", line);
  requirePart(chart, ".pz-spark-chart__latest").textContent = latest;
  requirePart(chart, ".pz-spark-chart__plot").setAttribute("aria-label", `${label}: latest ${latest}, low ${format(low)}, high ${format(high)}`);
  const dot = requirePart(chart, ".pz-spark-chart__dot");
  dot.style.insetInlineStart = `${last.x}%`;
  dot.style.insetBlockStart = `${(last.y / VIEW_HEIGHT) * PERCENT}%`;
}
