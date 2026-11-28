<script setup lang="ts">
import { computed, useId } from "vue";

const HIGH_RATIO = 0.9;
const PERCENT = 100;

/** A reading against a known limit. Turns to the danger colour near the limit. */
const props = withDefaults(
  defineProps<{
    label: string;
    value: number;
    max?: number;
    /** Text for the reading, e.g. "412 of 500 MB". */
    valueText?: string;
  }>(),
  { max: 100 },
);

const id = useId();
const safeMax = computed(() => (props.max > 0 ? props.max : 1));
const ratio = computed(() => Math.min(1, Math.max(0, props.value / safeMax.value)));
const isHigh = computed(() => ratio.value >= HIGH_RATIO);
const reading = computed(() => props.valueText ?? `${Math.round(ratio.value * PERCENT)}%`);
</script>

<template>
  <div class="pz-meter" :data-state="isHigh ? 'high' : 'ok'">
    <div class="pz-meter__head">
      <span :id="id" class="pz-label">{{ label }}</span>
      <span class="pz-meter__value">{{ isHigh ? `${reading}, nearly full` : reading }}</span>
    </div>
    <div
      class="pz-meter__bar"
      role="meter"
      :aria-labelledby="id"
      aria-valuemin="0"
      :aria-valuemax="safeMax"
      :aria-valuenow="Math.min(safeMax, Math.max(0, value))"
      :aria-valuetext="reading"
    >
      <div class="pz-meter__fill" :style="{ inlineSize: `${ratio * PERCENT}%` }" />
    </div>
  </div>
</template>
