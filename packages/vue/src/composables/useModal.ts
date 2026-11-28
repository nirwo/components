import { nextTick, onMounted, watch } from "vue";
import type { Ref } from "vue";

/**
 * Keeps a native <dialog> in step with an `open` flag. Only touches the element in the browser.
 * The browser can close the dialog by itself (Escape). Call the returned function after asking for
 * that change: on the next tick it puts the dialog back in step with a flag that did not follow.
 */
export function useModal(dialog: Readonly<Ref<HTMLDialogElement | null>>, isOpen: () => boolean): () => void {
  const sync = () => {
    const element = dialog.value;
    if (!element) return;
    if (isOpen() && !element.open) element.showModal();
    if (!isOpen() && element.open) element.close();
  };

  onMounted(sync);
  watch(isOpen, sync, { flush: "post" });
  return () => {
    void nextTick(sync);
  };
}
