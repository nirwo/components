"use client";

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import type { SxProps, Theme } from "@mui/material/styles";

import { RemoveButton } from "./parts";
import { mix, pz } from "./theme";

export type TagProps = {
  label: string;
  /** Shows a small dot before the label. */
  hasDot?: boolean;
  /** When set, the tag gets a remove button that calls this. */
  onRemove?: () => void;
  /** Verb used to name the remove button, followed by the label. */
  removeLabel?: string;
  className?: string;
  sx?: SxProps<Theme>;
};

/** Small chip for something the user has applied and can take away again: an MUI Chip with onDelete. */
export function Tag({ label, hasDot = false, onRemove, removeLabel = "Remove", className, sx }: TagProps) {
  return (
    <Chip
      component="span"
      className={className}
      label={<span dir="auto">{label}</span>}
      tabIndex={onRemove ? -1 : undefined}
      icon={hasDot ? <Box component="span" aria-hidden sx={{ inlineSize: 8, blockSize: 8, borderRadius: "50%", background: pz.primary, ml: "10px !important" }} /> : undefined}
      onDelete={onRemove}
      deleteIcon={onRemove ? <RemoveButton label={`${removeLabel} ${label}`} /> : undefined}
      sx={[{ background: mix(pz.primary, 12, pz.surface), color: pz.ink, boxShadow: `inset 0 0 0 1px ${mix(pz.primary, 30)}` }, ...(Array.isArray(sx) ? sx : [sx])]}
    />
  );
}
