import { each, emit } from "./ready.js";

export {
  barChartMarkup,
  computeBarHeights,
  computeDonutArcs,
  donutChartMarkup,
  renderBarChart,
  renderDonutChart,
} from "./display-2.js";

const SORT_VALUE_ATTRIBUTE = "data-pz-sort-value";
const COLUMN_ID_ATTRIBUTE = "data-pz-column";
const COMPARE_MIN = 0;
const COMPARE_MAX = 100;
const COPY_FEEDBACK_MS = 2000;
const DEFAULT_COPIED_LABEL = "Copied";
const DEFAULT_COPY_FAILED_LABEL = "Could not copy. Select the text instead.";

/** @typedef {{ columnId: string, direction: "ascending" | "descending" }} DataTableSort */

/** Row order as first seen, per table body, so equal values always fall back to it. */
const originalOrder = new WeakMap();

/**
 * Finds a required part of a component, and says which one is missing rather than failing later.
 * @param {Element} component
 * @param {string} selector
 * @returns {HTMLElement | null}
 */
function findPart(component, selector) {
  const part = component.querySelector(selector);
  if (!part) console.error(`Prism: expected ${selector} inside`, component);
  return part;
}

/** @param {Element} cell */
function readSortValue(cell) {
  const raw = cell.getAttribute(SORT_VALUE_ATTRIBUTE) ?? cell.textContent.trim();
  const number = Number(raw);
  return raw !== "" && Number.isFinite(number) ? number : raw;
}

/**
 * @param {string | number} a
 * @param {string | number} b
 */
function compareValues(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** @param {HTMLTableCellElement} head */
function columnIdOf(head) {
  return head.getAttribute(COLUMN_ID_ATTRIBUTE) ?? String(head.cellIndex);
}

/**
 * @param {Element} table
 * @returns {HTMLTableCellElement[]}
 */
function sortableHeads(table) {
  return [...table.querySelectorAll(".pz-table__head")].filter((head) => head.querySelector(".pz-table__sort"));
}

/**
 * @param {HTMLTableCellElement} head
 * @param {string} direction "ascending", "descending" or "none"
 */
function markHead(head, direction) {
  head.setAttribute("aria-sort", direction);
  const [up, down] = head.querySelectorAll(".pz-table__arrow");
  up?.toggleAttribute("data-active", direction === "ascending");
  down?.toggleAttribute("data-active", direction === "descending");
}

/**
 * @param {Element} table
 * @param {number} columnIndex
 * @param {number} sign
 */
function reorderRows(table, columnIndex, sign) {
  const rows = [...table.querySelectorAll("tbody > .pz-table__row")];
  const body = rows[0]?.parentElement;
  if (!body) return;
  const order = originalOrder.get(body) ?? new Map();
  originalOrder.set(body, order);
  for (const row of rows) if (!order.has(row)) order.set(row, order.size);
  const valueOf = (row) => readSortValue(row.cells[columnIndex]);
  rows.sort((a, b) => sign * compareValues(valueOf(a), valueOf(b)) || order.get(a) - order.get(b));
  body.prepend(...rows);
}

/**
 * Sorts a DataTable by one of its sortable columns, without firing `pz:sortchange`.
 * @param {Element} table the `.pz-table` element
 * @param {DataTableSort} sort `columnId` is the column's `data-pz-column`, or its zero-based position
 */
export function sortDataTable(table, sort) {
  const heads = sortableHeads(table);
  const target = heads.find((head) => columnIdOf(head) === sort.columnId);
  if (!target) throw new Error(`Prism: DataTable has no sortable column "${sort.columnId}"`);
  for (const head of heads) markHead(head, head === target ? sort.direction : "none");
  reorderRows(table, target.cellIndex, sort.direction === "ascending" ? 1 : -1);
}

/** @param {HTMLElement} table */
function setupTable(table) {
  table.addEventListener("click", (event) => {
    const head = event.target.closest(".pz-table__sort")?.closest(".pz-table__head");
    if (!head || !table.contains(head)) return;
    const isAscending = head.getAttribute("aria-sort") === "ascending";
    const sort = { columnId: columnIdOf(head), direction: isAscending ? "descending" : "ascending" };
    sortDataTable(table, sort);
    emit(table, "sortchange", sort);
  });
}

/**
 * Moves a CompareSlider's divider, without firing `pz:valuechange`.
 * @param {HTMLElement} compare the `.pz-compare` element
 * @param {number} value how much of the "before" side shows, from 0 to 100
 */
export function setCompareValue(compare, value) {
  const range = findPart(compare, ".pz-compare__range");
  if (!range) return;
  const position = Math.min(COMPARE_MAX, Math.max(COMPARE_MIN, value));
  const labelOf = (side) => compare.querySelector(`.pz-compare__tag[data-side="${side}"]`)?.textContent.trim() ?? "";
  range.value = String(position);
  compare.style.setProperty("--pz-pos", `${position}%`);
  range.setAttribute("aria-valuetext", `${position}% ${labelOf("before")}, ${COMPARE_MAX - position}% ${labelOf("after")}`);
}

/** @param {HTMLElement} compare */
function setupCompare(compare) {
  const range = findPart(compare, ".pz-compare__range");
  if (!range) return;
  // A reload can restore the range to where the visitor left it; the divider has to follow.
  setCompareValue(compare, Number(range.value));
  range.addEventListener("input", () => {
    const value = Number(range.value);
    setCompareValue(compare, value);
    emit(compare, "valuechange", { value });
  });
}

/**
 * @param {Element} item
 * @param {"nextElementSibling" | "previousElementSibling"} step
 * @returns {HTMLElement | null}
 */
function nearestRemoveButton(item, step) {
  for (let sibling = item[step]; sibling; sibling = sibling[step]) {
    const button = sibling.querySelector(".pz-tag__remove");
    if (button) return button;
  }
  return null;
}

/** @param {Element} tag */
function removeTag(tag) {
  const holder = tag.parentElement;
  const item = holder?.matches("li") && holder.childElementCount === 1 ? holder : tag;
  const neighbour = nearestRemoveButton(item, "nextElementSibling") ?? nearestRemoveButton(item, "previousElementSibling");
  item.remove();
  // Without this the keyboard position is lost with the removed button.
  neighbour?.focus();
}

/** @param {HTMLElement} tag */
function setupTag(tag) {
  const button = findPart(tag, ".pz-tag__remove");
  button?.addEventListener("click", () => {
    const label = tag.querySelector(".pz-tag__label")?.textContent ?? "";
    emit(tag, "remove", { label });
    removeTag(tag);
  });
}

/** @param {HTMLElement} block */
function setupCode(block) {
  const button = findPart(block, ".pz-code__copy");
  const status = findPart(block, ".pz-code__status");
  const code = findPart(block, ".pz-code__code");
  if (!button || !status || !code) return;
  let timer;
  const show = (state) => {
    const messages = {
      idle: "",
      copied: block.dataset.pzCopiedLabel ?? DEFAULT_COPIED_LABEL,
      failed: block.dataset.pzCopyFailedLabel ?? DEFAULT_COPY_FAILED_LABEL,
    };
    status.dataset.status = state;
    status.textContent = messages[state];
    window.clearTimeout(timer);
    if (state !== "idle") timer = window.setTimeout(() => show("idle"), COPY_FEEDBACK_MS);
  };
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      show("copied");
    } catch {
      // Clipboard access can be refused by the browser or the page's permissions; the user is told in the status.
      show("failed");
    }
  });
}

/**
 * Wires DataTable sorting, CompareSlider, removable Tags and CodeBlock copy buttons under `root`.
 * @param {ParentNode} root
 */
export function init(root) {
  each(root, ".pz-table", setupTable);
  each(root, ".pz-compare", setupCompare);
  each(root, ".pz-tag[data-removable]", setupTag);
  each(root, ".pz-code", setupCode);
}
