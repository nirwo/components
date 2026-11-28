<script setup lang="ts">
import { computed, ref } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";

const MIN = 0;
const MAX = 100;
const DEFAULT_POSITION = 50;

/**
 * Two versions of the same thing with a divider to drag or move with the arrow keys.
 * Slots: `before` (the start side of the divider; not interactive, the slider covers it) and `after`
 * (the end side; it also sets the height). Use `v-model` for the position, or pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    /** Names the slider, e.g. "Compare raw and mastered audio". */
    label: string;
    beforeLabel?: string;
    afterLabel?: string;
    /** How much of the "before" side shows at first, from 0 to 100, when `v-model` is not bound. */
    defaultValue?: number;
    /** The position from 0 to 100, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: number;
  }>(),
  { beforeLabel: "Before", afterLabel: "After", defaultValue: DEFAULT_POSITION },
);

const emit = defineEmits<{
  /** The divider was moved. */
  "update:modelValue": [position: number];
}>();
const model = useControlled(() => props.modelValue, props.defaultValue, (next) => emit("update:modelValue", next));
const position = computed(() => Math.min(MAX, Math.max(MIN, model.value)));
const control = ref<HTMLInputElement | null>(null);
const resync = useNativeSync(control, () => String(position.value));
const valueText = computed(
  () => `${position.value}% ${props.beforeLabel}, ${MAX - position.value}% ${props.afterLabel}`,
);

function onInput(event: Event) {
  model.value = Number((event.target as HTMLInputElement).value);
  resync();
}
</script>

<template>
  <div class="pz-compare" :style="{ '--pz-pos': `${position}%` }">
    <div class="pz-compare__after"><slot name="after" /></div>
    <div class="pz-compare__clip">
      <div class="pz-compare__before"><slot name="before" /></div>
    </div>
    <span class="pz-compare__tag" data-side="before" aria-hidden="true">{{ beforeLabel }}</span>
    <span class="pz-compare__tag" data-side="after" aria-hidden="true">{{ afterLabel }}</span>
    <span class="pz-compare__divider" aria-hidden="true">
      <span class="pz-compare__handle" />
    </span>
    <input
      ref="control"
      type="range"
      class="pz-compare__range"
      :min="MIN"
      :max="MAX"
      :value="position"
      :aria-label="label"
      :aria-valuetext="valueText"
      @input="onInput"
    />
  </div>
</template>
