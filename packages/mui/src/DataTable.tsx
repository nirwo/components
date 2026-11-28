"use client";

import { useId, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import type { SxProps, Theme } from "@mui/material/styles";

import { srOnly } from "./parts";
import { pz } from "./theme";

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
  sx?: SxProps<Theme>;
};

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

function sortRows<Row>(rows: ReadonlyArray<Row>, columns: ReadonlyArray<DataTableColumn<Row>>, sort: DataTableSort | null): ReadonlyArray<Row> {
  const sortValue = columns.find((column) => column.id === sort?.columnId)?.sortValue;
  if (!sort || !sortValue) return rows;
  const sign = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => sign * compareValues(sortValue(a), sortValue(b)));
}

/** Table of records on MUI Table, with typed columns, optional sorting, and its own scroll area on narrow screens. */
export function DataTable<Row>({ caption, isCaptionHidden = false, columns, rows, getRowId, sort, defaultSort = null, onSortChange, emptyMessage = "Nothing to show yet.", className, sx }: DataTableProps<Row>) {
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
    <TableContainer
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className={className}
      sx={[{ borderRadius: pz.radiusContainer, background: pz.surface, boxShadow: pz.shadow }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Table sx={{ "& caption": { captionSide: "top" }, "& td, & th": { fontSize: 15 } }}>
        <Box
          component="caption"
          id={captionId}
          sx={isCaptionHidden ? srOnly : { textAlign: "start", p: "20px 16px 8px !important", color: `${pz.ink} !important`, font: `700 1.125rem/1.25 ${pz.fontDisplay} !important` }}
        >
          {caption}
        </Box>
        <TableHead>
          <TableRow>
            {columns.map((column) => {
              const direction = active?.columnId === column.id ? active.direction : undefined;
              return (
                <TableCell key={column.id} align={column.isNumeric ? "right" : "left"} aria-sort={column.sortValue ? (direction ?? "none") : undefined} sortDirection={direction === "ascending" ? "asc" : direction === "descending" ? "desc" : false}>
                  {column.sortValue ? (
                    <TableSortLabel active={Boolean(direction)} direction={direction === "descending" ? "desc" : "asc"} onClick={() => toggleSort(column.id)}>
                      {column.header}
                    </TableSortLabel>
                  ) : (
                    column.header
                  )}
                </TableCell>
              );
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((row) => (
            <TableRow key={getRowId(row)} hover>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  component={column.isRowHeader ? "th" : "td"}
                  scope={column.isRowHeader ? "row" : undefined}
                  align={column.isNumeric ? "right" : "left"}
                  sx={{ fontVariantNumeric: column.isNumeric ? "tabular-nums" : undefined, fontWeight: column.isRowHeader ? 600 : undefined }}
                >
                  {column.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {sorted.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} sx={{ textAlign: "center", color: pz.inkSoft, py: 4 }}>
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
