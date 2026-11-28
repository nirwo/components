<script setup lang="ts">
import { computed } from "vue";

import { useControlled } from "./composables/useControlled";
import type { OrbitStep } from "./types/core";

const FULL_TURN_DEG = 360;

/**
 * Ordered steps on a ring. The arc fills up to the chosen step, whose detail shows in the centre.
 * Use `v-model` for the chosen step's id, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    /** Accessible name for the group, e.g. "Episode pipeline". */
    label: string;
    /** Steps in order, clockwise from the top. Works best with 3 to 8. */
    steps: ReadonlyArray<OrbitStep>;
    /** Id chosen at first when `v-model` is not bound. Defaults to the first step. */
    defaultValue?: string;
    /** Diameter in pixels. */
    size?: number;
    /** The chosen step's id, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: string;
  }>(),
  { size: 300 },
);

const emit = defineEmits<{
  /** A step was chosen. */
  "update:modelValue": [id: string];
}>();
const chosen = useControlled(
  () => props.modelValue,
  props.defaultValue ?? props.steps[0]?.id,
  (next: string) => emit("update:modelValue", next),
);
const selectedIndex = computed(() => Math.max(0, props.steps.findIndex((step) => step.id === chosen.value)));
const selected = computed(() => props.steps[selectedIndex.value]);
const orbitStyle = computed(() => ({
  "--pz-size": `${props.size}px`,
  "--pz-n": props.steps.length,
  "--pz-i": selectedIndex.value,
}));

function choose(id: string) {
  chosen.value = id;
}
</script>

<template>
  <div role="group" :aria-label="label" class="pz-orbit" :style="orbitStyle">
    <div class="pz-orbit__ring" aria-hidden="true" />
    <button
      v-for="(step, index) in steps"
      :key="step.id"
      type="button"
      class="pz-orbit__node"
      :aria-pressed="index === selectedIndex"
      :aria-label="`Step ${index + 1}: ${step.label}`"
      :data-done="index < selectedIndex ? '' : undefined"
      :style="{ '--pz-a': `${(index / steps.length) * FULL_TURN_DEG}deg` }"
      @click="choose(step.id)"
    >
      {{ index + 1 }}
    </button>
    <div v-if="selected" class="pz-orbit__centre" aria-live="polite">
      <p class="pz-orbit__title">{{ selected.label }}</p>
      <p v-if="selected.detail" class="pz-orbit__detail">{{ selected.detail }}</p>
    </div>
  </div>
</template>
