<script setup lang="ts">
import { computed, ref } from "vue";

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
  }>(),
  { size: 300 },
);

const model = defineModel<string>();
const inner = ref(props.defaultValue ?? props.steps[0]?.id);
const selectedIndex = computed(() => {
  const selectedId = model.value ?? inner.value;
  return Math.max(0, props.steps.findIndex((step) => step.id === selectedId));
});
const selected = computed(() => props.steps[selectedIndex.value]);
const orbitStyle = computed(() => ({
  "--pz-size": `${props.size}px`,
  "--pz-n": props.steps.length,
  "--pz-i": selectedIndex.value,
}));

function choose(id: string) {
  inner.value = id;
  model.value = id;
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
