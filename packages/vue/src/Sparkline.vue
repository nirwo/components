<script setup lang="ts">
import { computed, useId } from "vue";

const VIEW_WIDTH = 100;
const VIEW_HEIGHT = 32;
const PADDING_Y = 3;
const PERCENT = 100;
const COORDINATE_DIGITS = 2;

/** Small trend line with the latest reading called out. Renders nothing when `values` is empty. */
const props = withDefaults(
  defineProps<{
    label: string;
    values: ReadonlyArray<number>;
    format?: (value: number) => string;
  }>(),
  { format: String },
);

const gradientId = useId();

const chart = computed(() => {
  const { values, format } = props;
  if (values.length === 0) return null;
  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = high - low || 1;
  const stepX = values.length > 1 ? VIEW_WIDTH / (values.length - 1) : 0;
  const points = values.map((value, index) => ({
    x: index * stepX,
    y: VIEW_HEIGHT - PADDING_Y - ((value - low) / range) * (VIEW_HEIGHT - PADDING_Y * 2),
  }));
  const line = points
    .map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(COORDINATE_DIGITS)} ${point.y.toFixed(COORDINATE_DIGITS)}`)
    .join(" ");
  const last = points[points.length - 1];
  const latest = format(values[values.length - 1]);
  return {
    line,
    area: `${line} L${VIEW_WIDTH} ${VIEW_HEIGHT} L0 ${VIEW_HEIGHT} Z`,
    latest,
    summary: `${props.label}: latest ${latest}, low ${format(low)}, high ${format(high)}`,
    dotStyle: { insetInlineStart: `${last.x}%`, insetBlockStart: `${(last.y / VIEW_HEIGHT) * PERCENT}%` },
  };
});
</script>

<template>
  <figure v-if="chart" class="pz-spark-chart" style="margin: 0">
    <figcaption class="pz-spark-chart__head">
      <span class="pz-label">{{ label }}</span>
      <span class="pz-spark-chart__latest">{{ chart.latest }}</span>
    </figcaption>
    <div class="pz-spark-chart__plot" role="img" :aria-label="chart.summary">
      <svg :viewBox="`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style="stop-color: var(--pz-primary); stop-opacity: 0.35" />
            <stop offset="1" style="stop-color: var(--pz-primary); stop-opacity: 0" />
          </linearGradient>
        </defs>
        <path :d="chart.area" :fill="`url(#${gradientId})`" />
        <path :d="chart.line" class="pz-spark-chart__line" />
      </svg>
      <span class="pz-spark-chart__dot" :style="chart.dotStyle" />
    </div>
  </figure>
</template>
