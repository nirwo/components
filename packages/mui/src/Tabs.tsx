"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import MuiTab from "@mui/material/Tab";
import MuiTabs from "@mui/material/Tabs";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type TabItem = { id: string; label: string; content: ReactNode; isDisabled?: boolean };

export type TabsProps = {
  /** Accessible name for the tab list, e.g. "Episode sections". */
  label: string;
  items: ReadonlyArray<TabItem>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Switch between sibling panels of content: MUI Tabs with arrow keys, Home and End. */
export function Tabs({ label, items, value, defaultValue, onValueChange, className, sx }: TabsProps) {
  const baseId = useId();
  const [inner, setInner] = useState(defaultValue);
  const chosenId = value ?? inner;
  const isSelectable = items.some((item) => item.id === chosenId && !item.isDisabled);
  // Falls back to the first enabled tab when the chosen one is missing, removed or disabled.
  const selectedId = isSelectable ? chosenId : items.find((item) => !item.isDisabled)?.id;

  return (
    <Box className={className} sx={sx}>
      <MuiTabs
        value={selectedId ?? false}
        aria-label={label}
        variant="scrollable"
        scrollButtons={false}
        onChange={(_event, id: string) => {
          setInner(id);
          onValueChange?.(id);
        }}
        sx={{ borderBottom: `1.5px solid ${pz.line}` }}
      >
        {items.map((item) => (
          <MuiTab
            key={item.id}
            value={item.id}
            label={item.label}
            disabled={item.isDisabled}
            id={`${baseId}-tab-${item.id}`}
            aria-controls={`${baseId}-panel-${item.id}`}
          />
        ))}
      </MuiTabs>
      {items.map((item) => (
        <Box
          key={item.id}
          role="tabpanel"
          id={`${baseId}-panel-${item.id}`}
          aria-labelledby={`${baseId}-tab-${item.id}`}
          tabIndex={0}
          hidden={item.id !== selectedId}
          sx={{ pt: 2.5, borderRadius: 1 }}
        >
          {item.content}
        </Box>
      ))}
    </Box>
  );
}
