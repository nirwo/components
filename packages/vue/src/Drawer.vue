<script setup lang="ts">
import { ref, useId } from "vue";

import OverlayPartsClose from "./OverlayPartsClose.vue";
import { useModal } from "./composables/useModal";

/**
 * Side sheet on the native <dialog> for a task that should keep the page in view behind it.
 * Bind `v-model:open` to open and close it. Slots: default (the body) and `footer` (actions
 * pinned to the bottom edge).
 */
withDefaults(
  defineProps<{
    title: string;
    /** Accessible name of the close button. */
    closeLabel?: string;
  }>(),
  { closeLabel: "Close" },
);

const emit = defineEmits<{
  /** Fired when the drawer closes: close button, Escape, a click outside it, or `open` set to false. */
  close: [];
}>();

const isOpen = defineModel<boolean>("open", { default: false });
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();

useModal(dialog, () => isOpen.value);

function onNativeClose() {
  isOpen.value = false;
  emit("close");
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
