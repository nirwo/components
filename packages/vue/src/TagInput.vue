<script setup lang="ts">
import { computed, ref, useAttrs, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { controlAttrs, describedBy, hasFlag, invalidState, rootAttrs } from "./lib/attrs";

const SEPARATOR = ",";

defineOptions({ inheritAttrs: false });

/**
 * Free-form labels. Enter or a comma adds one, Backspace in the empty box removes the last.
 * Native attributes and listeners (`autocomplete`, `@blur`, ...) go to the text `<input>`.
 * `disabled` also disables the remove buttons; `required` asks for at least one tag.
 * Use `v-model` for the list of tags, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    /** Tags shown at first when `v-model` is not bound. */
    defaultValue?: ReadonlyArray<string>;
    placeholder?: string;
    hint?: string;
    /** When set, replaces the hint and marks the input invalid. */
    error?: string;
    /** Stop accepting tags once this many exist. */
    maxTags?: number;
    /** Form field name. When set, the tags are submitted comma-separated in a hidden input of this name. */
    name?: string;
    /** Id of the text `<input>`. Generated when omitted. */
    id?: string;
    /** The list of tags, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: ReadonlyArray<string>;
  }>(),
  { maxTags: Number.POSITIVE_INFINITY },
);

const emit = defineEmits<{
  /** Tags were added or one was removed. The payload is a new array. */
  "update:modelValue": [tags: ReadonlyArray<string>];
}>();
const attrs = useAttrs();
const autoId = useId();
const inputId = computed(() => props.id ?? autoId);
const input = ref<HTMLInputElement | null>(null);
const draft = ref("");
const status = ref("");

const tags = useControlled<ReadonlyArray<string>>(
  () => props.modelValue,
  props.defaultValue ?? [],
  (next) => emit("update:modelValue", next),
);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${inputId.value}-note` : undefined));

/** Read while rendering: attrs are not reactive. */
const isOff = () => hasFlag(attrs, "disabled");
/** The text box is emptied after every tag, so it can only be required while there are no tags. */
const isRequired = () => hasFlag(attrs, "required") && tags.value.length === 0;

const normalise = (tag: string) => tag.trim().toLocaleLowerCase();

function commit(next: string[], message: string) {
  status.value = message;
  tags.value = next;
}

function setDraft(text: string) {
  draft.value = text;
  if (input.value) input.value.value = text;
}

/** Splits the text into new tags and the pieces that were duplicates or over the limit. */
function sortPieces(text: string) {
  const next = [...tags.value];
  const skipped: string[] = [];
  const pieces = text.split(SEPARATOR).map((part) => part.trim()).filter(Boolean);
  for (const piece of pieces) {
    const isDuplicate = next.some((tag) => normalise(tag) === normalise(piece));
    if (isDuplicate || next.length >= props.maxTags) skipped.push(piece);
    else next.push(piece);
  }
  return { next, skipped };
}

/** Adds every new, non-empty piece of the text and reports what was skipped. */
function add(text: string) {
  const { next, skipped } = sortPieces(text);
  const added = next.slice(tags.value.length);
  setDraft("");
  if (added.length === 0 && skipped.length === 0) return;
  const addedText = added.length > 0 ? `Added ${added.join(", ")}. ` : "";
  const skippedText = skipped.length > 0 ? `Not added: ${skipped.join(", ")} (already there or the list is full).` : "";
  commit(next, addedText + skippedText);
}

function remove(index: number) {
  const removed = tags.value[index];
  commit(tags.value.filter((_, position) => position !== index), `Removed ${removed}.`);
  input.value?.focus();
}

function onInput(event: Event) {
  const text = (event.target as HTMLInputElement).value;
  if (text.includes(SEPARATOR)) add(text);
  else draft.value = text;
}

function onKeyDown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Backspace" && draft.value === "" && tags.value.length > 0) return remove(tags.value.length - 1);
  const isAddKey = event.key === "Enter" || event.key === SEPARATOR;
  if (!isAddKey || draft.value.trim() === "") return;
  event.preventDefault();
  add(draft.value);
}

function onBlur() {
  if (draft.value.trim() !== "") add(draft.value);
}
</script>

<template>
  <div class="pz-tags" v-bind="rootAttrs($attrs)">
    <label class="pz-label" :for="inputId">{{ label }}</label>
    <div class="pz-tags__box" :data-invalid="error ? '' : undefined">
      <ul v-if="tags.length > 0" class="pz-tags__list" :aria-label="`${label}, ${tags.length} added`">
        <li v-for="(tag, index) in tags" :key="tag" class="pz-tags__tag">
          <span class="pz-tags__text" dir="auto">{{ tag }}</span>
          <button
            type="button"
            class="pz-tags__remove"
            :aria-label="`Remove ${tag}`"
            :disabled="isOff()"
            @click="remove(index)"
          >
            <span class="pz-tags__cross" aria-hidden="true" />
          </button>
        </li>
      </ul>
      <input
        :id="inputId"
        ref="input"
        class="pz-tags__input"
        type="text"
        dir="auto"
        enterkeyhint="done"
        :placeholder="tags.length === 0 ? placeholder : undefined"
        :value="draft"
        v-bind="controlAttrs($attrs)"
        :required="isRequired()"
        :aria-invalid="invalidState($attrs, Boolean(error))"
        :aria-describedby="describedBy($attrs, noteId)"
        @input="onInput"
        @keydown="onKeyDown"
        @blur="onBlur"
      />
      <input v-if="name" type="hidden" :name="name" :value="tags.join(SEPARATOR)" />
    </div>
    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
    <p class="pz-sr" role="status">{{ status }}</p>
  </div>
</template>
