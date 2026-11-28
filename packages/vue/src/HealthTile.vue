<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useIsOnScreen } from "./composables/useIsOnScreen";
import { headingTag } from "./lib/heading";
import { isReading, statusForValue } from "./lib/monitoring-status";
import { areaPath, linePath, scaleTrace } from "./lib/monitoring-trace";
import StatusGlyph from "./StatusGlyph.vue";

import type { MonitorHeadingLevel, MonitorStatus, MonitorThresholds } from "./types/monitoring";

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 30;
const PADDING_Y = 3;
const PERCENT = 100;

/** A service at a glance: its state as shape and colour, one figure, and the recent trend. */
const props = withDefaults(
  defineProps<{
    /** Service or host name. */
    name: string;
    /** The reading shown large, e.g. 182. `null` when nothing arrived. */
    value: number | null;
    /** e.g. "ms p95". */
    unit?: string;
    format?: (value: number) => string;
    /** Recent readings, oldest first, drawn as a trace under the figure. */
    history?: ReadonlyArray<number>;
    /** Works the status out from the value. Ignored when `status` is passed. */
    thresholds?: MonitorThresholds;
    status?: MonitorStatus;
    /** One line under the figure, e.g. "Error rate 0.4%". */
    note?: string;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { format: String, headingLevel: 3 },
);

const titleId = useId();
const gradientId = useId();
const root = ref<HTMLElement | null>(null);
const isOnScreen = useIsOnScreen(root);
const heading = computed(() => headingTag(props.headingLevel));
const reading = computed(() => (isReading(props.value) ? props.value : null));
const state = computed(() => props.status ?? statusForValue(reading.value, props.thresholds));

const trace = computed(() => {
  const readings = (props.history ?? []).filter(isReading);
  if (readings.length <= 1) return null;
  const { points } = scaleTrace(readings, { width: VIEW_WIDTH, height: VIEW_HEIGHT, padding: PADDING_Y });
  const last = points[points.length - 1];
  return {
    area: areaPath(points, VIEW_HEIGHT),
    line: linePath(points),
    dotStyle: { insetInlineStart: `${last.x}%`, insetBlockStart: `${(last.y / VIEW_HEIGHT) * PERCENT}%` },
  };
});
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-labelledby="titleId"
    class="pz-surface pz-tile"
    :data-status="state"
    :data-paused="isOnScreen ? undefined : ''"
  >
    <div class="pz-tile__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ name }}</component>
      <StatusGlyph :status="state" is-label-shown />
    </div>
    <p class="pz-tile__figure">{{ reading === null ? "—" : format(reading) }}<span v-if="unit && reading !== null" class="pz-tile__unit">{{ ` ${unit}` }}</span></p>
    <p v-if="note" class="pz-widget__note">{{ note }}</p>
    <div v-if="trace" class="pz-tile__trace" aria-hidden="true">
      <svg :viewBox="`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`" preserveAspectRatio="none">
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" class="pz-tile__stop" style="stop-opacity: 0.32" />
            <stop offset="1" class="pz-tile__stop" style="stop-opacity: 0" />
          </linearGradient>
        </defs>
        <path class="pz-tile__area" :d="trace.area" :fill="`url(#${gradientId})`" />
        <path class="pz-tile__line" :d="trace.line" />
      </svg>
      <span class="pz-tile__dot" :style="trace.dotStyle" />
    </div>
  </div>
</template>
