<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";

const DEFAULT_LENGTH = 6;
const NOT_DIGIT = /\D/g;
const NOT_ALPHANUMERIC = /[^a-z0-9]/gi;

/**
 * One box per character of a short verification code. Typing advances, Backspace goes back, paste fills every box.
 * Use `v-model` for the code, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    /** Names the whole group, e.g. "Verification code". */
    label: string;
    length?: number;
    /** Code shown at first when `v-model` is not bound. */
    defaultValue?: string;
    /** Accept letters as well as digits. */
    isAlphanumeric?: boolean;
    hint?: string;
    /** When set, replaces the hint and marks the boxes invalid. */
    error?: string;
    /** Form field name. When set, the whole code is submitted in a hidden input of this name. */
    name?: string;
    isDisabled?: boolean;
    /** The code, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: string;
  }>(),
  { length: DEFAULT_LENGTH, isAlphanumeric: false, isDisabled: false },
);

const emit = defineEmits<{
  /** Fired once every box is filled. */
  complete: [code: string];
  /** A character was typed, pasted or removed. */
  "update:modelValue": [code: string];
}>();

const id = useId();
const row = ref<HTMLElement | null>(null);
const model = useControlled(() => props.modelValue, props.defaultValue ?? "", (next) => emit("update:modelValue", next));

const clean = (text: string) => text.replace(props.isAlphanumeric ? NOT_ALPHANUMERIC : NOT_DIGIT, "").toUpperCase();
const current = computed(() => clean(model.value).slice(0, props.length));
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${id}-note` : undefined));

const boxes = () => Array.from(row.value?.querySelectorAll<HTMLInputElement>(".pz-otp__box") ?? []);
const focusBox = (index: number) => boxes()[Math.max(0, Math.min(index, props.length - 1))]?.focus();

function commit(next: string, focusIndex: number) {
  const hasChanged = next !== current.value;
  focusBox(focusIndex);
  if (!hasChanged) return;
  model.value = next;
  if (next.length === props.length) emit("complete", next);
}

/** Writes typed or autofilled text starting at a box; the code never has gaps, so writing past the end appends. */
function writeAt(index: number, text: string) {
  const start = Math.min(index, current.value.length);
  const next = (current.value.slice(0, start) + text + current.value.slice(start + text.length)).slice(0, props.length);
  commit(next, start + text.length);
}

const removeAt = (index: number) => commit(current.value.slice(0, index) + current.value.slice(index + 1), index);

/** Puts the code back into the boxes, dropping anything typed that was not accepted. */
async function syncBoxes() {
  await nextTick();
  boxes().forEach((box, index) => {
    box.value = current.value[index] ?? "";
  });
}

function onInput(index: number, event: Event) {
  const boxText = (event.target as HTMLInputElement).value;
  const text = clean((event as InputEvent).data ?? boxText);
  if (text) writeAt(index, text);
  else if (boxText === "" && index < current.value.length) removeAt(index);
  void syncBoxes();
}

function onKeyDown(index: number, event: KeyboardEvent) {
  if (event.key === "ArrowLeft") focusBox(index - 1);
  if (event.key === "ArrowRight") focusBox(index + 1);
  if (event.key !== "Backspace") return;
  event.preventDefault();
  removeAt(index < current.value.length ? index : current.value.length - 1);
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault();
  const pasted = clean(event.clipboardData?.getData("text") ?? "").slice(0, props.length);
  if (pasted) commit(pasted, pasted.length);
}
</script>

<template>
  <fieldset class="pz-otp" :disabled="isDisabled" :aria-describedby="noteId">
    <legend class="pz-label">{{ label }}</legend>
    <!-- Codes read left to right in every language, so the row does not mirror. -->
    <div ref="row" class="pz-otp__row" dir="ltr">
      <input
        v-for="(_, index) in length"
        :key="index"
        class="pz-otp__box"
        type="text"
        :inputmode="isAlphanumeric ? 'text' : 'numeric'"
        :autocomplete="index === 0 ? 'one-time-code' : 'off'"
        autocapitalize="characters"
        :aria-label="`Character ${index + 1} of ${length}`"
        :aria-invalid="error ? true : undefined"
        :value="current[index] ?? ''"
        @input="onInput(index, $event)"
        @keydown="onKeyDown(index, $event)"
        @paste="onPaste"
        @focus="($event.target as HTMLInputElement).select()"
      />
    </div>
    <input v-if="name" type="hidden" :name="name" :value="current" />
    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </fieldset>
</template>
