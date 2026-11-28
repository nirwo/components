export type DataTableSortDirection = "ascending" | "descending";

export interface DataTableSort {
  columnId: string;
  direction: DataTableSortDirection;
}

export interface DataTableColumn<Row> {
  id: string;
  header: string;
  /** The cell's text. Runs on the server. */
  cell: (row: Row) => string | number;
  /** Makes the column sortable. Return the value to compare rows by. */
  sortValue?: (row: Row) => string | number;
  /** Right-aligns the column and uses tabular figures. */
  isNumeric?: boolean;
  /** Marks this column's cells as the header of their row. */
  isRowHeader?: boolean;
}

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** Rows in the order of the first render. The browser behaviour takes over sorting after that. */
export function sortRows<Row>(
  rows: ReadonlyArray<Row>,
  columns: ReadonlyArray<DataTableColumn<Row>>,
  sort: DataTableSort | null,
): ReadonlyArray<Row> {
  const sortValue = columns.find((column) => column.id === sort?.columnId)?.sortValue;
  if (!sort || !sortValue) return rows;
  const sign = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => sign * compareValues(sortValue(a), sortValue(b)));
}

/**
 * The value for `data-pz-sort-value`, which the behaviour sorts by in place of the cell text.
 * Left out when the text already says the same thing.
 */
export function sortValueAttribute<Row>(column: DataTableColumn<Row>, row: Row): string | undefined {
  if (!column.sortValue) return undefined;
  const value = String(column.sortValue(row));
  return value === String(column.cell(row)) ? undefined : value;
}
