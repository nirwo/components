<script setup lang="ts">
import { computed, ref, useId } from "vue";

import Button from "./Button.vue";

/** Message input that grows with its text. Enter sends, Shift+Enter adds a line. */
withDefaults(
  defineProps<{
    /** Accessible name for the text area. */
    label: string;
    placeholder?: string;
    sendLabel?: string;
  }>(),
  { sendLabel: "Send" },
);

const emit = defineEmits<{
  /** The message was sent. The payload is the trimmed text. */
  send: [text: string];
}>();

const id = useId();
const text = ref("");
const trimmed = computed(() => text.value.trim());

function send() {
  if (!trimmed.value) return;
  emit("send", trimmed.value);
  text.value = "";
}

function onInput(event: Event) {
  text.value = (event.target as HTMLTextAreaElement).value;
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  send();
}
</script>

<template>
  <div class="pz-prompt">
    <label class="pz-sr" :for="id">{{ label }}</label>
    <textarea :id="id" rows="1" :value="text" :placeholder="placeholder" @input="onInput" @keydown="onKeyDown" />
    <Button variant="spark" :disabled="!trimmed" @click="send">{{ sendLabel }}</Button>
  </div>
</template>
