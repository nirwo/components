<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";

/**
 * A range input with its label and current reading.
 * Use `v-model` for the number, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max?: number;
    step?: number;
    /** Number at first when `v-model` is not bound. Defaults to `min`. */
    defaultValue?: number;
    /** Turns the number into the text shown and announced, e.g. `(v) => v + " dB"`. */
    format?: (value: number) => string;
    /** Any CSS background, to replace the filled track (e.g. a hue ramp). */
    track?: string;
    /** The number, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: number;
  }>(),
  { min: 0, max: 100, step: 1, format: String },
);

const PERCENT = 100;

const emit = defineEmits<{
  /** The thumb was moved. */
  "update:modelValue": [value: number];
}>();
const id = useId();
const current = useControlled(() => props.modelValue, props.defaultValue ?? props.min, (next) => emit("update:modelValue", next));
const control = ref<HTMLInputElement | null>(null);
const resync = useNativeSync(control, () => String(current.value));
const reading = computed(() => props.format(current.value));
const inputStyle = computed(() => {
  const span = props.max - props.min || 1;
  return { "--pz-fill": `${((current.value - props.min) / span) * PERCENT}%`, "--pz-track": props.track };
});

function onInput(event: Event) {
  current.value = Number((event.target as HTMLInputElement).value);
  resync();
}
</script>

<template>
  <div class="pz-slider">
    <div class="pz-slider__head">
      <label class="pz-label" :for="id">{{ label }}</label>
      <output class="pz-slider__value" :for="id">{{ reading }}</output>
    </div>
    <input
      :id="id"
      ref="control"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="current"
      :aria-valuetext="reading"
      :style="inputStyle"
      @input="onInput"
    />
  </div>
</template>
