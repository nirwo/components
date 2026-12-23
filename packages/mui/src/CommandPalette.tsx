"use client";

import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import Box from "@mui/material/Box";
import MuiDialog from "@mui/material/Dialog";
import InputBase from "@mui/material/InputBase";
import type { SxProps, Theme } from "@mui/material/styles";

import { pz } from "./theme";

export type Command = { id: string; label: string; hint?: string };

export type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name, e.g. "Commands". */
  label: string;
  commands: ReadonlyArray<Command>;
  onRun: (id: string) => void;
  placeholder?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Type to filter a list of actions, then run one with Enter. Built on MUI Dialog. */
export function CommandPalette({ open, onClose, label, commands, onRun, placeholder = "Type a command", className, sx }: CommandPaletteProps) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const needle = query.trim().toLowerCase();
  const matches = commands.filter((command) => command.label.toLowerCase().includes(needle));
  const activeIndex = Math.min(cursor, matches.length - 1);
  const optionId = (index: number) => `${listId}-${index}`;

  const close = () => {
    setQuery("");
    setCursor(0);
    onClose();
  };

  const run = (command: Command | undefined) => {
    if (!command) return;
    onRun(command.id);
    close();
  };

  const move = (step: number) => {
    if (matches.length === 0) return;
    const next = (activeIndex + step + matches.length) % matches.length;
    setCursor(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowUp") move(-1);
    else if (event.key === "Enter") run(matches[activeIndex]);
    else return;
    event.preventDefault();
  };

  return (
    <MuiDialog
      open={open}
      onClose={close}
      aria-label={label}
      className={className}
      fullWidth
      maxWidth="sm"
      sx={sx}
      slotProps={{ paper: { sx: { p: 1, alignSelf: "flex-start", mt: "12vh" } } }}
    >
      <InputBase
        autoFocus
        fullWidth
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCursor(0);
        }}
        onKeyDown={onKeyDown}
        slotProps={{
          input: {
            role: "combobox",
            "aria-label": label,
            "aria-expanded": true,
            "aria-controls": listId,
            "aria-activedescendant": matches.length ? optionId(activeIndex) : undefined,
            "aria-autocomplete": "list",
            autoComplete: "off",
          },
        }}
        sx={{ px: 2, minHeight: 56, "& input:focus-visible": { outline: 0, boxShadow: "none" }, font: `500 17px/1.3 ${pz.fontBody}`, borderBottom: `1px solid ${pz.line}` }}
      />
      <Box
        component="ul"
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={matches.length === 0}
        sx={{ listStyle: "none", m: 0, p: 0.5, maxHeight: 320, overflowY: "auto" }}
      >
        {matches.map((command, index) => (
          <Box
            component="li"
            key={command.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            onPointerMove={() => setCursor(index)}
            onClick={() => run(command)}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              p: "12px 14px",
              borderRadius: "12px",
              cursor: "pointer",
              font: `500 15px/1.3 ${pz.fontBody}`,
              color: index === activeIndex ? pz.onSelected : pz.ink,
              background: index === activeIndex ? pz.selected : "transparent",
            }}
          >
            {command.label}
            {command.hint ? (
              <Box component="span" sx={{ color: index === activeIndex ? "inherit" : pz.inkSoft, fontSize: 13 }}>
                {command.hint}
              </Box>
            ) : null}
          </Box>
        ))}
      </Box>
      {matches.length === 0 ? (
        <Box component="p" role="status" sx={{ m: 0, p: 2, color: pz.inkSoft }}>
          No command matches “{query.trim()}”. Try a shorter word.
        </Box>
      ) : null}
    </MuiDialog>
  );
}
