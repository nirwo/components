"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import MuiDialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import type { SxProps, Theme } from "@mui/material/styles";

export type DialogProps = {
  open: boolean;
  /** Called when the dialog closes, including with the Escape key and a click on the backdrop. */
  onClose: () => void;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
  sx?: SxProps<Theme>;
};

/** MUI Dialog: focus trap, Escape and focus return come from MUI. */
export function Dialog({ open, onClose, title, children, actions, className, sx }: DialogProps) {
  const titleId = useId();
  return (
    <MuiDialog open={open} onClose={onClose} aria-labelledby={titleId} className={className} sx={sx}>
      <DialogTitle id={titleId}>{title}</DialogTitle>
      {children ? <DialogContent>{children}</DialogContent> : null}
      {actions ? <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>{actions}</DialogActions> : null}
    </MuiDialog>
  );
}
