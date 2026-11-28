"use client";

import { useId, useState } from "react";
import Box from "@mui/material/Box";
import MuiMenu from "@mui/material/Menu";
import MenuItemBase from "@mui/material/MenuItem";
import type { SxProps, Theme } from "@mui/material/styles";

import { Button } from "./Button";
import { pz } from "./theme";

export type MenuItem = { id: string; label: string; isDisabled?: boolean; isDanger?: boolean };

export type MenuProps = {
  /** Text on the button that opens the menu. */
  label: string;
  items: ReadonlyArray<MenuItem>;
  onSelect?: (id: string) => void;
  className?: string;
  sx?: SxProps<Theme>;
};

/** A button that opens a short list of actions: MUI Menu, which also flips at the viewport edge. */
export function Menu({ label, items, onSelect, className, sx }: MenuProps) {
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const listId = `${baseId}-list`;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const isOpen = Boolean(anchor);

  return (
    <Box className={className} sx={[{ display: "inline-block" }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Button
        id={triggerId}
        variant="quiet"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        endIcon={
          <Box component="span" aria-hidden sx={{ inlineSize: 7, blockSize: 7, borderRight: "2px solid", borderBottom: "2px solid", rotate: "45deg", mt: "-3px" }} />
        }
      >
        {label}
      </Button>
      <MuiMenu
        id={listId}
        anchorEl={anchor}
        open={isOpen}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { "aria-labelledby": triggerId, sx: { py: 0.75 } }, paper: { sx: { minWidth: 200 } } }}
      >
        {items.map((item) => (
          <MenuItemBase
            key={item.id}
            disabled={item.isDisabled}
            data-danger={item.isDanger ? "" : undefined}
            sx={{ font: `500 15px/1.3 ${pz.fontBody}`, color: item.isDanger ? pz.danger : pz.ink }}
            onClick={() => {
              setAnchor(null);
              onSelect?.(item.id);
            }}
          >
            {item.label}
          </MenuItemBase>
        ))}
      </MuiMenu>
    </Box>
  );
}
