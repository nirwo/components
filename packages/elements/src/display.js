// Entry for the display group: registers <pz-data-table> here and the rest through the imports below.
import { init, sortDataTable } from "../../html/src/display.js";

import { PrismElement, define, el, svg, uid } from "./base.js";
import "./display-2.js";
import "./display-3.js";
import { asList, hasRequired, isBlank } from "./display-shared.js";

const ARROW_UP_PATH = "M5 1 9 6H1Z";
const ARROW_DOWN_PATH = "M5 15 1 10h8Z";
const DEFAULT_EMPTY_MESSAGE = "Nothing to show yet.";
const SORT_DIRECTIONS = ["ascending", "descending"];

function isSortable(column) {
  return column.isSortable === true || typeof column.sortValue === "function";
}

function isDetailObject(value) {
  return value !== null && typeof value === "object" && !(value instanceof Node);
}

function sortArrows() {
  return svg(
    "svg",
    { class: "pz-table__arrows", viewBox: "0 0 10 16", "aria-hidden": "true" },
    svg("path", { class: "pz-table__arrow", d: ARROW_UP_PATH }),
    svg("path", { class: "pz-table__arrow", d: ARROW_DOWN_PATH }),
  );
}

function headCell(column) {
  const header = String(column.header ?? "");
  const attributes = { scope: "col", class: "pz-table__head", "data-numeric": column.isNumeric === true };
  if (!isSortable(column)) return el("th", attributes, header);
  const button = el("button", { type: "button", class: "pz-table__sort" }, header, sortArrows());
  return el("th", { ...attributes, "aria-sort": "none", "data-pz-column": column.id }, button);
}

/** One cell as { text, sortValue, dateTime }, whether it came from a function, an object or a scalar. */
function readCell(column, row) {
  const raw = typeof column.cell === "function" ? column.cell(row) : row[column.id];
  const detail = isDetailObject(raw) ? raw : { text: raw };
  const sortValue = typeof column.sortValue === "function" ? column.sortValue(row) : detail.sortValue;
  return { ...detail, sortValue };
}

function cellContent(cell) {
  if (cell.text instanceof Node) return cell.text;
  const text = isBlank(cell.text) ? "" : String(cell.text);
  return cell.dateTime ? el("time", { datetime: cell.dateTime }, text) : text;
}

function bodyCell(column, row) {
  const cell = readCell(column, row);
  const isRowHeader = column.isRowHeader === true;
  const attributes = {
    scope: isRowHeader ? "row" : null,
    class: "pz-table__cell",
    "data-numeric": column.isNumeric === true,
    "data-row-header": isRowHeader,
    "data-pz-sort-value": isBlank(cell.sortValue) ? null : cell.sortValue,
  };
  return el(isRowHeader ? "th" : "td", attributes, cellContent(cell));
}

function bodyRows(columns, rows, emptyMessage) {
  if (rows.length === 0) {
    return el("tr", null, el("td", { class: "pz-table__empty", colspan: columns.length }, emptyMessage));
  }
  return rows.map((row) => el("tr", { class: "pz-table__row" }, columns.map((column) => bodyCell(column, row))));
}

/**
 * <pz-data-table>: a table of records with typed columns and optional sorting. Columns and rows
 * are JSON props; a row is an object keyed by column id.
 */
class DataTable extends PrismElement {
  static props = {
    caption: "string",
    isCaptionHidden: "boolean",
    columns: "json",
    rows: "json",
    sort: "json",
    defaultSort: "json",
    emptyMessage: "string",
  };
  static init = init;

  /** The sort in effect, kept across re-renders. Undefined until the first render. */
  #activeSort;

  constructor() {
    super();
    this.addEventListener("pz:sortchange", (event) => {
      if (event.target === this.firstElementChild) this.#activeSort = event.detail;
    });
  }

  render() {
    if (!hasRequired(this, ["caption"])) return [];
    const columns = asList(this.columns);
    const captionId = uid("pz-table-caption");
    const captionClass = this.isCaptionHidden ? "pz-sr" : "pz-table__caption";
    const emptyMessage = this.emptyMessage ?? DEFAULT_EMPTY_MESSAGE;
    return el(
      "div",
      { class: "pz-table", role: "region", "aria-labelledby": captionId, tabindex: "0" },
      el(
        "table",
        { class: "pz-table__grid" },
        el("caption", { id: captionId, class: captionClass }, this.caption),
        el("thead", null, el("tr", null, columns.map(headCell))),
        el("tbody", null, bodyRows(columns, asList(this.rows), emptyMessage)),
      ),
    );
  }

  rendered() {
    if (this.#activeSort === undefined) this.#activeSort = this.sort ?? this.defaultSort ?? null;
    this.#applySort();
  }

  update(name) {
    if (name !== "sort") return false;
    this.#activeSort = this.sort ?? null;
    // Clearing the sort re-renders, which puts the rows back in the order they were given.
    if (!this.#activeSort) return false;
    this.#applySort();
    return true;
  }

  #applySort() {
    const table = this.querySelector(":scope > .pz-table");
    const sort = this.#activeSort;
    if (!table || !sort) return;
    const isKnownColumn = asList(this.columns).some((column) => String(column.id) === sort.columnId && isSortable(column));
    if (!isKnownColumn || !SORT_DIRECTIONS.includes(sort.direction)) {
      console.error("Prism: <pz-data-table> cannot sort by", sort, this);
      return;
    }
    sortDataTable(table, sort);
  }
}

define("pz-data-table", DataTable);
