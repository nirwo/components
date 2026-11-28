"use client";

import { useId, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type DataTableSortDirection = "ascending" | "descending";

export type DataTableSort = { columnId: string; direction: DataTableSortDirection };

export type DataTableColumn<Row> = {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** Makes the column sortable. Return the value to compare rows by. */
  sortValue?: (row: Row) => string | number;
  /** Right-aligns the column and uses tabular figures. */
  isNumeric?: boolean;
  /** Marks this column's cells as the header of their row. */
  isRowHeader?: boolean;
};

export type DataTableProps<Row> = {
  /** Names the table. Always read by screen readers; shown above the table unless hidden. */
  caption: string;
  isCaptionHidden?: boolean;
  columns: ReadonlyArray<DataTableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  getRowId: (row: Row) => string;
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort) => void;
  /** Shown in place of rows when there are none. */
  emptyMessage?: string;
  className?: string;
};

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function sortRows<Row>(
  rows: ReadonlyArray<Row>,
  columns: ReadonlyArray<DataTableColumn<Row>>,
  sort: DataTableSort | null,
): ReadonlyArray<Row> {
  const sortValue = columns.find((column) => column.id === sort?.columnId)?.sortValue;
  if (!sort || !sortValue) return rows;
  const sign = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => sign * compareValues(sortValue(a), sortValue(b)));
}

function SortArrows({ direction }: { direction: DataTableSortDirection | undefined }) {
  return (
    <svg className="pz-table__arrows" viewBox="0 0 10 16" aria-hidden="true">
      <path className="pz-table__arrow" data-active={direction === "ascending" ? "" : undefined} d="M5 1 9 6H1Z" />
      <path className="pz-table__arrow" data-active={direction === "descending" ? "" : undefined} d="M5 15 1 10h8Z" />
    </svg>
  );
}

type HeadCellProps<Row> = {
  column: DataTableColumn<Row>;
  direction: DataTableSortDirection | undefined;
  onSort: (columnId: string) => void;
};

function HeadCell<Row>({ column, direction, onSort }: HeadCellProps<Row>) {
  return (
    <th
      scope="col"
      className="pz-table__head"
      data-numeric={column.isNumeric ? "" : undefined}
      aria-sort={column.sortValue ? (direction ?? "none") : undefined}
    >
      {column.sortValue ? (
        <button type="button" className="pz-table__sort" onClick={() => onSort(column.id)}>
          {column.header}
          <SortArrows direction={direction} />
        </button>
      ) : (
        column.header
      )}
    </th>
  );
}

function BodyRow<Row>({ row, columns }: { row: Row; columns: ReadonlyArray<DataTableColumn<Row>> }) {
  return (
    <tr className="pz-table__row">
      {columns.map((column) => {
        const CellTag = column.isRowHeader ? "th" : "td";
        return (
          <CellTag
            key={column.id}
            scope={column.isRowHeader ? "row" : undefined}
            className="pz-table__cell"
            data-numeric={column.isNumeric ? "" : undefined}
            data-row-header={column.isRowHeader ? "" : undefined}
          >
            {column.cell(row)}
          </CellTag>
        );
      })}
    </tr>
  );
}

/** Table of records with typed columns, optional sorting, and its own scroll area on narrow screens. */
export function DataTable<Row>({
  caption,
  isCaptionHidden = false,
  columns,
  rows,
  getRowId,
  sort,
  defaultSort = null,
  onSortChange,
  emptyMessage = "Nothing to show yet.",
  className,
}: DataTableProps<Row>) {
  const captionId = useId();
  const [inner, setInner] = useState<DataTableSort | null>(defaultSort);
  const active = sort === undefined ? inner : sort;
  const sorted = useMemo(() => sortRows(rows, columns, active), [rows, columns, active]);

  const toggleSort = (columnId: string) => {
    const isAscending = active?.columnId === columnId && active.direction === "ascending";
    const next: DataTableSort = { columnId, direction: isAscending ? "descending" : "ascending" };
    setInner(next);
    onSortChange?.(next);
  };

  return (
    <div className={cx("pz-table", className)} role="region" aria-labelledby={captionId} tabIndex={0}>
      <table className="pz-table__grid">
        <caption id={captionId} className={isCaptionHidden ? "pz-sr" : "pz-table__caption"}>
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <HeadCell
                key={column.id}
                column={column}
                direction={active?.columnId === column.id ? active.direction : undefined}
                onSort={toggleSort}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <BodyRow key={getRowId(row)} row={row} columns={columns} />
          ))}
          {sorted.length === 0 ? (
            <tr>
              <td className="pz-table__empty" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
