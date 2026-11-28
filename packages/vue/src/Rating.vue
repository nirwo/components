<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";

const DEFAULT_MAX = 5;
const STAR_PATH = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z";
const PERCENT = 100;

/**
 * A 1 to N star score. Arrow keys change it; read-only mode displays an existing score.
 * Use `v-model` for the score, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    /** Number of stars. */
    max?: number;
    /** Score shown at first when `v-model` is not bound. */
    defaultValue?: number;
    /** Show a score, fractions included, instead of asking for one. */
    isReadOnly?: boolean;
    /** Form field name. Generated when omitted. */
    name?: string;
    /** The score, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: number;
  }>(),
  { max: DEFAULT_MAX, isReadOnly: false },
);

const emit = defineEmits<{
  /** A score was chosen. */
  "update:modelValue": [score: number];
}>();
const autoName = useId();
const model = useControlled(() => props.modelValue, props.defaultValue ?? 0, (next) => emit("update:modelValue", next));

const current = computed(() => Math.min(props.max, Math.max(0, model.value)));
const group = ref<HTMLElement | null>(null);
const resync = useNativeSync(group, (radio) => radio.value === String(current.value));
const fillStyle = computed(() => ({ "--pz-rating-fill": `${(current.value / props.max) * PERCENT}%` }));
const summary = computed(() => (current.value > 0 ? `${current.value} of ${props.max}` : "Not rated yet"));

const starWord = (count: number) => (count === 1 ? "star" : "stars");

function choose(next: number) {
  model.value = next;
  resync();
}
</script>

<template>
  <div v-if="isReadOnly" class="pz-rating" data-readonly="">
    <span class="pz-sr">{{ label }}: {{ current }} out of {{ max }} stars</span>
    <span class="pz-rating__stars" aria-hidden="true" :style="fillStyle">
      <svg v-for="count in max" :key="count" class="pz-rating__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path :d="STAR_PATH" />
      </svg>
      <span class="pz-rating__fill">
        <svg v-for="count in max" :key="count" class="pz-rating__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path :d="STAR_PATH" />
        </svg>
      </span>
    </span>
    <span class="pz-rating__value" aria-hidden="true">{{ current }}</span>
  </div>
  <fieldset v-else ref="group" class="pz-rating">
    <legend class="pz-label">{{ label }}</legend>
    <div class="pz-rating__row">
      <label v-for="count in max" :key="count" class="pz-rating__star" :data-filled="count <= current ? '' : undefined">
        <input
          type="radio"
          class="pz-rating__input"
          :name="name ?? autoName"
          :value="count"
          :checked="count === current"
          @change="choose(count)"
        />
        <svg class="pz-rating__icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="STAR_PATH" /></svg>
        <span class="pz-sr">{{ count }} {{ starWord(count) }}</span>
      </label>
      <output class="pz-rating__value">{{ summary }}</output>
    </div>
  </fieldset>
</template>
