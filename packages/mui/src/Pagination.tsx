"use client";

import { useState } from "react";
import MuiPagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type PaginationProps = {
  /** Total number of pages. */
  count: number;
  /** Current page, starting at 1. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblingCount?: number;
  /** Accessible name for the landmark. */
  label?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

const FIRST_PAGE = 1;

const Previous = () => <span>Previous</span>;
const Next = () => <span>Next</span>;

/** Move through a long list one page at a time, or jump to a page. MUI Pagination. */
export function Pagination({ count, value, defaultValue = FIRST_PAGE, onValueChange, siblingCount = 1, label = "Pagination", className, sx }: PaginationProps) {
  const [inner, setInner] = useState(defaultValue);
  if (count < FIRST_PAGE) return null;
  const current = Math.min(Math.max(value ?? inner, FIRST_PAGE), count);

  return (
    <MuiPagination
      count={count}
      page={current}
      siblingCount={siblingCount}
      aria-label={label}
      className={className}
      onChange={(_event, page) => {
        setInner(page);
        onValueChange?.(page);
      }}
      getItemAriaLabel={(type, page) => (type === "page" ? `Page ${page}` : type === "previous" ? "Previous page" : "Next page")}
      renderItem={(item) => (
        <PaginationItem
          {...item}
          slots={{ previous: Previous, next: Next }}
          sx={
            item.type === "previous" || item.type === "next"
              ? { px: 1.75, minHeight: 36, boxShadow: `inset 0 0 0 1px ${pz.lineStrong}` }
              : { minWidth: 36, minHeight: 36 }
          }
        />
      )}
      sx={sx}
    />
  );
}
