import { onMounted, watch } from "vue";
import type { Ref } from "vue";

/** Keeps a native <dialog> in step with an `open` flag. Only touches the element in the browser. */
export function useModal(dialog: Readonly<Ref<HTMLDialogElement | null>>, isOpen: () => boolean) {
  const sync = () => {
    const element = dialog.value;
    if (!element) return;
    if (isOpen() && !element.open) element.showModal();
    if (!isOpen() && element.open) element.close();
  };

  onMounted(sync);
  watch(isOpen, sync, { flush: "post" });
}
