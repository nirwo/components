"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";

export type DialogProps = {
  open: boolean;
  /** Called when the dialog closes, including with the Escape key. */
  onClose: () => void;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

/** Modal built on the native <dialog>: focus trap, Escape and focus return come from the browser. */
export function Dialog({ open, onClose, title, children, actions, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className={cx("pz-dialog", className)} aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId} className="pz-dialog__title">
        {title}
      </h2>
      {children ? <div className="pz-dialog__body">{children}</div> : null}
      {actions ? <div className="pz-dialog__actions">{actions}</div> : null}
    </dialog>
  );
}
