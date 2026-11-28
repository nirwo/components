import type { DataTableColumn, DataTableSort } from "../types/display";

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** Rows in the order the sort asks for. Returns the same rows when the sorted column cannot be sorted. */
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

/** The sort that clicking a column's header asks for: ascending first, then the other way round. */
export function nextSort(current: DataTableSort | null, columnId: string): DataTableSort {
  const isAscending = current?.columnId === columnId && current.direction === "ascending";
  return { columnId, direction: isAscending ? "descending" : "ascending" };
}
