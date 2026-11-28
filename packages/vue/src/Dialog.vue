<script setup lang="ts">
import { ref, useId } from "vue";

import { useModal } from "./composables/useModal";

/**
 * Modal built on the native <dialog>: focus trap, Escape and focus return come from the browser.
 * Bind `v-model:open`. The default slot is the body and `#actions` holds the buttons.
 */
defineProps<{ title: string }>();

const emit = defineEmits<{
  /** The dialog closed, including with the Escape key. */
  close: [];
}>();

const open = defineModel<boolean>("open", { default: false });
const dialog = ref<HTMLDialogElement | null>(null);
const titleId = useId();

useModal(dialog, () => open.value);

function onClose() {
  open.value = false;
  emit("close");
}
</script>

<template>
  <dialog ref="dialog" class="pz-dialog" :aria-labelledby="titleId" @close="onClose">
    <h2 :id="titleId" class="pz-dialog__title">{{ title }}</h2>
    <div v-if="$slots.default" class="pz-dialog__body"><slot /></div>
    <div v-if="$slots.actions" class="pz-dialog__actions"><slot name="actions" /></div>
  </dialog>
</template>
