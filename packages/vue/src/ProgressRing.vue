<script setup lang="ts">
import { computed } from "vue";

import type { ProgressRingFormat } from "./types/overlays";

const VIEW_BOX = 100;
const CENTRE = VIEW_BOX / 2;
const STROKE = 10;
const RADIUS = CENTRE - STROKE / 2;
/** The arc is normalised to this length so the dash maths is a plain percentage. */
const PATH_LENGTH = 100;

const formatPercent: ProgressRingFormat = (value, max) => `${Math.round((value / max) * PATH_LENGTH)}%`;

/** Circular progress for work with a known amount, such as an upload or an export. */
const props = withDefaults(
  defineProps<{
    /** Accessible name, e.g. "Upload progress". */
    label: string;
    value: number;
    max?: number;
    /** Diameter in pixels. */
    size?: number;
    /** Text for the centre and for assistive tech. Defaults to a whole percentage. */
    format?: ProgressRingFormat;
  }>(),
  { max: 100, size: 96, format: undefined },
);

const safeMax = computed(() => (props.max > 0 ? props.max : 1));
const clamped = computed(() => Math.min(Math.max(props.value, 0), safeMax.value));
const filled = computed(() => (clamped.value / safeMax.value) * PATH_LENGTH);
const text = computed(() => (props.format ?? formatPercent)(clamped.value, safeMax.value));
</script>

<template>
  <div
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    :aria-valuemax="safeMax"
    :aria-valuenow="clamped"
    :aria-valuetext="text"
    class="pz-ring"
    :style="{ '--pz-size': `${size}px` }"
  >
    <svg class="pz-ring__svg" :viewBox="`0 0 ${VIEW_BOX} ${VIEW_BOX}`" aria-hidden="true" focusable="false">
      <circle class="pz-ring__track" :cx="CENTRE" :cy="CENTRE" :r="RADIUS" :pathLength="PATH_LENGTH" />
      <circle
        class="pz-ring__fill"
        :cx="CENTRE"
        :cy="CENTRE"
        :r="RADIUS"
        :pathLength="PATH_LENGTH"
        :stroke-dasharray="`${filled} ${PATH_LENGTH}`"
      />
    </svg>
    <span class="pz-ring__value" aria-hidden="true">{{ text }}</span>
  </div>
</template>
