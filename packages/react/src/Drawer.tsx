"use client";

import { useId, useRef } from "react";
import type { MouseEvent, ReactNode } from "react";

import { cx } from "./cx";
import { CloseButton } from "./OverlayParts";
import { useModal } from "./useModal";

export type DrawerProps = {
  open: boolean;
  /** Called when the drawer closes: close button, Escape, or a click outside it. */
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Actions pinned to the bottom edge. */
  footer?: ReactNode;
  /** Accessible name of the close button. */
  closeLabel?: string;
  className?: string;
};

/** Side sheet on the native <dialog> for a task that should keep the page in view behind it. */
export function Drawer({ open, onClose, title, children, footer, closeLabel = "Close", className }: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useModal(ref, open);

  // The dialog has no padding, so a click that lands on the element itself is a click on the backdrop.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  };

  return (
    <dialog
      ref={ref}
      className={cx("pz-drawer", className)}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={closeOnBackdrop}
    >
      <div className="pz-drawer__panel">
        <header className="pz-drawer__head">
          <h2 id={titleId} className="pz-drawer__title" dir="auto">
            {title}
          </h2>
          <CloseButton label={closeLabel} onClick={() => ref.current?.close()} />
        </header>
        <div className="pz-drawer__body">{children}</div>
        {footer ? <footer className="pz-drawer__foot">{footer}</footer> : null}
      </div>
    </dialog>
  );
}
