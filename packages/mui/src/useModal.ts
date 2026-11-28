// Copied from packages/react/src/useModal.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
import { useEffect } from "react";
import type { RefObject } from "react";

/** Keeps a native <dialog> in step with an `open` flag. */
export function useModal(ref: RefObject<HTMLDialogElement | null>, open: boolean) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [ref, open]);
}
