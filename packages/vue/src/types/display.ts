export type DataTableSortDirection = "ascending" | "descending";

export interface DataTableSort {
  columnId: string;
  direction: DataTableSortDirection;
}

/** One column of a DataTable. For rich cells, leave `cell` out and fill the slot `cell-<id>`. */
export interface DataTableColumn<Row> {
  id: string;
  header: string;
  /** Text of the cell. The slot `cell-<id>` wins when it is filled. */
  cell?: (row: Row) => string | number;
  /** Makes the column sortable. Return the value to compare rows by. */
  sortValue?: (row: Row) => string | number;
  /** Right-aligns the column and uses tabular figures. */
  isNumeric?: boolean;
  /** Marks this column's cells as the header of their row. */
  isRowHeader?: boolean;
}

export interface BarChartItem {
  label: string;
  /** Zero or more. Negative values are drawn as zero. */
  value: number;
  /** Marks the bar for the period in progress. Use on one bar at most. */
  isCurrent?: boolean;
}

export interface DonutSegment {
  label: string;
  value: number;
}

export type StatChangeDirection = "up" | "down" | "flat";

export interface StatChange {
  direction: StatChangeDirection;
  /** The size of the change as shown, e.g. "12%" or "340 listens". */
  amount: string;
  /** What it is compared with, e.g. "than last week". */
  comparison?: string;
}

/** One event. For a rich description, fill the slot named after `id`. */
export interface TimelineItem {
  id: string;
  title: string;
  /** The date as it should be read, e.g. "12 November". */
  date: string;
  /** Machine-readable date for the same moment, e.g. "2026-11-12". */
  dateTime?: string;
  description?: string;
  /** Marks where things stand now. Use on one item, usually the most recent. */
  isCurrent?: boolean;
}

export interface KeyValueItem {
  label: string;
  /** Null, undefined and an empty string count as missing. */
  value?: string | number | null;
}
