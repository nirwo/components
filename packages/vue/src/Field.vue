<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useNativeSync } from "./composables/useNativeSync";
import { controlAttrs, describedBy, invalidState, rootAttrs } from "./lib/attrs";

/**
 * A labelled text input with a hint or an error under it.
 * `class` and `style` go to the wrapper; every other attribute and listener goes to the input.
 * Use `v-model` for the text, or leave it unbound and pass `defaultValue`.
 */
defineOptions({ inheritAttrs: false });

const props = defineProps<{
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the input invalid. */
  error?: string;
  /** Id for the input. Generated when left out. */
  id?: string;
  /** Text at first when `v-model` is not bound. */
  defaultValue?: string;
}>();

const model = defineModel<string>();
const autoId = useId();
const inner = ref(props.defaultValue ?? "");
const text = computed(() => model.value ?? inner.value);
const control = ref<HTMLInputElement | null>(null);
const resync = useNativeSync(control, () => text.value);
const inputId = computed(() => props.id ?? autoId);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${inputId.value}-note` : undefined));

function onInput(event: Event) {
  const next = (event.target as HTMLInputElement).value;
  inner.value = next;
  model.value = next;
  resync();
}
</script>

<template>
  <div class="pz-field" v-bind="rootAttrs($attrs)">
    <label class="pz-label" :for="inputId">{{ label }}</label>
    <input
      v-bind="controlAttrs($attrs)"
      :id="inputId"
      ref="control"
      class="pz-field__input"
      :value="text"
      :aria-invalid="invalidState($attrs, Boolean(error))"
      :aria-describedby="describedBy($attrs, noteId)"
      @input="onInput"
    />
    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
