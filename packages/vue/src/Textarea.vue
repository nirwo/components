<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { controlAttrs, describedBy, invalidState, rootAttrs } from "./lib/attrs";

/** Screen readers hear the remaining count only once it drops to this many characters. */
const ANNOUNCE_REMAINING_FROM = 20;
const DEFAULT_ROWS = 4;

defineOptions({ inheritAttrs: false });

/**
 * Longer free text, with a live character count when `maxlength` is set.
 * Native attributes and listeners (`name`, `required`, `placeholder`, ...) go to the `<textarea>`.
 * Use `v-model` for the text, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    hint?: string;
    /** When set, replaces the hint and marks the textarea invalid. */
    error?: string;
    /** Text shown at first when `v-model` is not bound. */
    defaultValue?: string;
    /** Longest text allowed. Setting it shows the character count. */
    maxlength?: number | string;
    rows?: number | string;
    /** Id of the `<textarea>`. Generated when omitted. */
    id?: string;
    /** The text, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: string;
  }>(),
  { rows: DEFAULT_ROWS },
);

const emit = defineEmits<{
  /** The text was edited. */
  "update:modelValue": [text: string];
}>();
const autoId = useId();

const areaId = computed(() => props.id ?? autoId);
const current = useControlled(() => props.modelValue, props.defaultValue ?? "", (next) => emit("update:modelValue", next));
const control = ref<HTMLTextAreaElement | null>(null);
const resync = useNativeSync(control, () => current.value);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${areaId.value}-note` : undefined));
const limit = computed(() => (props.maxlength === undefined ? undefined : Number(props.maxlength)));
const remaining = computed(() => (limit.value === undefined ? 0 : limit.value - current.value.length));
const shouldAnnounce = computed(() => limit.value !== undefined && remaining.value <= ANNOUNCE_REMAINING_FROM);

function onInput(event: Event) {
  current.value = (event.target as HTMLTextAreaElement).value;
  resync();
}
</script>

<template>
  <div class="pz-textarea" v-bind="rootAttrs($attrs)">
    <label class="pz-label" :for="areaId">{{ label }}</label>
    <textarea
      :id="areaId"
      ref="control"
      class="pz-textarea__input"
      dir="auto"
      :rows="rows"
      :maxlength="limit"
      :value="current"
      v-bind="controlAttrs($attrs)"
      :aria-invalid="invalidState($attrs, Boolean(error))"
      :aria-describedby="describedBy($attrs, noteId)"
      @input="onInput"
    />
    <div class="pz-textarea__foot">
      <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
      <p v-if="limit !== undefined" class="pz-textarea__count" :data-full="remaining <= 0 ? '' : undefined">
        <span aria-hidden="true">{{ current.length }} / {{ limit }}</span>
        <span class="pz-sr" aria-live="polite">{{ shouldAnnounce ? `${remaining} characters left` : "" }}</span>
      </p>
    </div>
  </div>
</template>
