<script setup lang="ts">
import { ref, useId } from "vue";

import OverlayPartsClose from "./OverlayPartsClose.vue";
import { useControlled } from "./composables/useControlled";
import { useModal } from "./composables/useModal";

/**
 * Side sheet on the native <dialog> for a task that should keep the page in view behind it.
 * Bind `v-model:open` to open and close it. Slots: default (the body) and `footer` (actions
 * pinned to the bottom edge).
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Accessible name of the close button. */
    closeLabel?: string;
    /** Whether it is open, as bound by `v-model:open`. While it is bound it is always what shows. */
    open?: boolean;
  }>(),
  { closeLabel: "Close", open: undefined },
);

const emit = defineEmits<{
  /** Fired when the drawer closes: close button, Escape, a click outside it, or `open` set to false. */
  close: [];
  /** It closed by itself (close button, Escape, a click outside it) and asks for `open` to follow. */
  "update:open": [isOpen: boolean];
}>();

const isOpen = useControlled(() => props.open, false, (next) => emit("update:open", next));
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();

const resync = useModal(dialog, () => isOpen.value);

function onNativeClose() {
  isOpen.value = false;
  emit("close");
  resync();
}

// The dialog has no padding, so a click that lands on the element itself is a click on the backdrop.
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === event.currentTarget) dialog.value?.close();
}
</script>

<template>
  <dialog ref="dialog" class="pz-drawer" :aria-labelledby="titleId" @close="onNativeClose" @click="closeOnBackdrop">
    <div class="pz-drawer__panel">
      <header class="pz-drawer__head">
        <h2 :id="titleId" class="pz-drawer__title" dir="auto">{{ title }}</h2>
        <OverlayPartsClose :label="closeLabel" @click="dialog?.close()" />
      </header>
      <div class="pz-drawer__body"><slot /></div>
      <footer v-if="$slots.footer" class="pz-drawer__foot"><slot name="footer" /></footer>
    </div>
  </dialog>
</template>
