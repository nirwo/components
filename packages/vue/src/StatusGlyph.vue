<script setup lang="ts">
import { computed } from "vue";

import { STATUS_LABEL } from "./lib/monitoring-status";

import type { MonitorStatus } from "./types/monitoring";

/**
 * Health state as a shape and a colour: a ticked circle, a triangle, a pulsing diamond or a
 * dashed ring, so the state still reads without colour.
 */
const props = withDefaults(
  defineProps<{
    status: MonitorStatus;
    /** Words for the state. Defaults to Healthy, Degraded, Down or No data. */
    label?: string;
    /** Show the words beside the shape. When hidden they are still read out. */
    isLabelShown?: boolean;
    /** A down glyph sends out a ring every couple of seconds. Turn it off in dense lists. */
    isPulsing?: boolean;
  }>(),
  { isLabelShown: false, isPulsing: true },
);

const words = computed(() => props.label ?? STATUS_LABEL[props.status]);
</script>

<template>
  <span class="pz-glyph" :data-status="status" :data-pulse="isPulsing ? '' : undefined">
    <span class="pz-glyph__mark" aria-hidden="true" />
    <span :class="isLabelShown ? 'pz-glyph__label' : 'pz-sr'">{{ words }}</span>
  </span>
</template>
