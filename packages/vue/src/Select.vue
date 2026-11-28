<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from "vue";

import { useControlled } from "./composables/useControlled";
import { controlAttrs, describedBy, invalidState, rootAttrs } from "./lib/attrs";
import type { SelectOption } from "./types/forms";

defineOptions({ inheritAttrs: false });

/**
 * Pick one value from a longer list, using the platform's own menu.
 * Native attributes and listeners (`name`, `required`, `disabled`, `@change`, ...) go to the `<select>`.
 * Use `v-model` for the value, or leave it unbound and pass `defaultValue`.
 */
const props = defineProps<{
  label: string;
  hint?: string;
  /** When set, replaces the hint and marks the select invalid. */
  error?: string;
  /** Choices to list. Use the default slot instead for option groups. */
  options?: ReadonlyArray<SelectOption>;
  /** Shown as a first, unselectable choice until the user picks one. */
  placeholder?: string;
  /** Value selected at first when `v-model` is not bound. */
  defaultValue?: string;
  /** Id of the `<select>`. Generated when omitted. */
  id?: string;
  /** The selected value, as bound by `v-model`. While it is bound it is always what shows. */
  modelValue?: string;
}>();

const emit = defineEmits<{
  /** An option was picked. */
  "update:modelValue": [value: string];
}>();
const autoId = useId();
const control = ref<HTMLSelectElement | null>(null);

const selectId = computed(() => props.id ?? autoId);
const current = useControlled(
  () => props.modelValue,
  props.defaultValue ?? (props.placeholder ? "" : undefined),
  (next: string) => emit("update:modelValue", next),
);
const note = computed(() => props.error ?? props.hint);
const noteId = computed(() => (note.value ? `${selectId.value}-note` : undefined));

/** Options from the default slot carry no `selected`, so the value is also set on the element. */
function syncControl() {
  if (control.value && current.value !== undefined) control.value.value = current.value;
}

function onChange(event: Event) {
  current.value = (event.target as HTMLSelectElement).value;
  // A parent that binds the value one-way may not accept the change: show what the model holds.
  void nextTick(syncControl);
}

onMounted(syncControl);
watch([current, () => props.options], syncControl, { flush: "post" });
</script>

<template>
  <div class="pz-select" v-bind="rootAttrs($attrs)">
    <label class="pz-label" :for="selectId">{{ label }}</label>
    <div class="pz-select__wrap">
      <select
        :id="selectId"
        ref="control"
        class="pz-select__input"
        v-bind="controlAttrs($attrs)"
        :aria-invalid="invalidState($attrs, Boolean(error))"
        :aria-describedby="describedBy($attrs, noteId)"
        @change="onChange"
      >
        <option v-if="placeholder" value="" disabled :selected="current === ''">{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="option.value"
          :value="option.value"
          :disabled="option.isDisabled"
          :selected="option.value === current"
        >
          {{ option.label }}
        </option>
        <slot />
      </select>
    </div>
    <p v-if="note" :id="noteId" class="pz-hint" :data-error="error ? '' : undefined">{{ note }}</p>
  </div>
</template>
