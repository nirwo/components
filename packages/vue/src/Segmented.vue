<script setup lang="ts" generic="T extends string">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import type { SegmentedOption } from "./types/core";

/**
 * Pick one of a few options. Arrow keys move the selection.
 * Use `v-model` for the chosen value, or leave it unbound and pass `defaultValue`.
 */
const props = defineProps<{
  label: string;
  options: ReadonlyArray<SegmentedOption<T>>;
  /** Value chosen at first when `v-model` is not bound. Defaults to the first option. */
  defaultValue?: T;
  /** The chosen value, as bound by `v-model`. While it is bound it is always what shows. */
  modelValue?: T;
}>();

const emit = defineEmits<{
  /** An option was chosen. */
  "update:modelValue": [value: T];
}>();
const name = useId();
const selected = useControlled(
  () => props.modelValue,
  props.defaultValue ?? props.options[0]?.value,
  (next: T) => emit("update:modelValue", next),
);
const group = ref<HTMLElement | null>(null);
const resync = useNativeSync(group, (radio) => radio.value === selected.value);
const trackStyle = computed(() => ({
  "--pz-n": props.options.length,
  "--pz-i": Math.max(0, props.options.findIndex((option) => option.value === selected.value)),
}));

function choose(next: T) {
  selected.value = next;
  resync();
}
</script>

<template>
  <fieldset ref="group" class="pz-seg">
    <legend class="pz-label">{{ label }}</legend>
    <div class="pz-seg__track" :style="trackStyle">
      <span class="pz-seg__thumb" aria-hidden="true" />
      <label v-for="option in options" :key="option.value" class="pz-seg__option">
        <input
          type="radio"
          :name="name"
          :value="option.value"
          :checked="option.value === selected"
          @change="choose(option.value)"
        />{{ option.label }}
      </label>
    </div>
  </fieldset>
</template>
