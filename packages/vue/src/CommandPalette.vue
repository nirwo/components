<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useModal } from "./composables/useModal";
import type { Command } from "./types/core";

/** Type to filter a list of actions, then run one with Enter. Bind `v-model:open`. */
const props = withDefaults(
  defineProps<{
    /** Accessible name, e.g. "Commands". */
    label: string;
    commands: ReadonlyArray<Command>;
    placeholder?: string;
    /** Whether it is open, as bound by `v-model:open`. While it is bound it is always what shows. */
    open?: boolean;
  }>(),
  { placeholder: "Type a command", open: undefined },
);

const emit = defineEmits<{
  /** The palette closed, including with the Escape key. */
  close: [];
  /** A command was chosen. The payload is its id. */
  run: [id: string];
  /** It closed by itself (Escape, a button inside it) and asks for `open` to follow. */
  "update:open": [isOpen: boolean];
}>();

const isOpen = useControlled(() => props.open, false, (next) => emit("update:open", next));
const dialog = ref<HTMLDialogElement | null>(null);
const listId = useId();
const query = ref("");
const cursor = ref(0);

const resync = useModal(dialog, () => isOpen.value);

const matches = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return props.commands.filter((command) => command.label.toLowerCase().includes(needle));
});
const activeIndex = computed(() => Math.min(cursor.value, matches.value.length - 1));
const optionId = (index: number) => `${listId}-${index}`;

function run(command: Command | undefined) {
  if (!command) return;
  emit("run", command.id);
  dialog.value?.close();
}

function move(step: number) {
  const count = matches.value.length;
  if (count === 0) return;
  const next = (activeIndex.value + step + count) % count;
  cursor.value = next;
  document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "ArrowDown") move(1);
  else if (event.key === "ArrowUp") move(-1);
  else if (event.key === "Enter") run(matches.value[activeIndex.value]);
  else return;
  event.preventDefault();
}

function onInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value;
  cursor.value = 0;
}

function onClose() {
  query.value = "";
  cursor.value = 0;
  isOpen.value = false;
  emit("close");
  resync();
}
</script>

<template>
  <dialog ref="dialog" class="pz-dialog pz-palette" :aria-label="label" @close="onClose">
    <input
      class="pz-palette__input"
      role="combobox"
      :aria-label="label"
      aria-expanded="true"
      :aria-controls="listId"
      :aria-activedescendant="matches.length ? optionId(activeIndex) : undefined"
      aria-autocomplete="list"
      autocomplete="off"
      :placeholder="placeholder"
      :value="query"
      @input="onInput"
      @keydown="onKeyDown"
    />
    <ul :id="listId" role="listbox" :aria-label="label" class="pz-palette__list" :hidden="matches.length === 0">
      <li
        v-for="(command, index) in matches"
        :id="optionId(index)"
        :key="command.id"
        role="option"
        :aria-selected="index === activeIndex"
        class="pz-palette__option"
        @pointermove="cursor = index"
        @click="run(command)"
      >
        {{ command.label }}<span v-if="command.hint" class="pz-palette__hint">{{ command.hint }}</span>
      </li>
    </ul>
    <p v-if="matches.length === 0" class="pz-palette__empty" role="status">No command matches “{{ query.trim() }}”. Try a shorter word.</p>
  </dialog>
</template>
