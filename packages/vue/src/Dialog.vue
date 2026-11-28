<script setup lang="ts">
import { ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useModal } from "./composables/useModal";

/**
 * Modal built on the native <dialog>: focus trap, Escape and focus return come from the browser.
 * Bind `v-model:open`. The default slot is the body and `#actions` holds the buttons.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Whether it is open, as bound by `v-model:open`. While it is bound it is always what shows. */
    open?: boolean;
  }>(),
  { open: undefined },
);

const emit = defineEmits<{
  /** The dialog closed, including with the Escape key. */
  close: [];
  /** It closed by itself (Escape, a button inside it) and asks for `open` to follow. */
  "update:open": [isOpen: boolean];
}>();

const isOpen = useControlled(() => props.open, false, (next) => emit("update:open", next));
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();

const resync = useModal(dialog, () => isOpen.value);

function onClose() {
  isOpen.value = false;
  emit("close");
  resync();
}
</script>

<template>
  <dialog ref="dialog" class="pz-dialog" :aria-labelledby="titleId" @close="onClose">
    <h2 :id="titleId" class="pz-dialog__title">{{ title }}</h2>
    <div v-if="$slots.default" class="pz-dialog__body"><slot /></div>
    <div v-if="$slots.actions" class="pz-dialog__actions"><slot name="actions" /></div>
  </dialog>
</template>
