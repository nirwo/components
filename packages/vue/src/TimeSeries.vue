<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { headingTag } from "./lib/heading";
import { SERIES_HEIGHT, SERIES_WIDTH, seriesModel } from "./lib/monitoring-series";

import type { MonitorHeadingLevel, TimeSeriesPoint } from "./types/monitoring";

const PERCENT = 100;
const MOVES: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/**
 * A line over time with an optional limit and an earlier period behind it. It draws itself in,
 * shades the stretches over the limit, and writes the story in one line: the peak and how long
 * the limit was crossed. Point or use the arrow keys to read any moment. Renders nothing when no
 * point has a finite value.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Readings, oldest first. */
    points: ReadonlyArray<TimeSeriesPoint>;
    /** Readings for the same moments in an earlier period, drawn faint and dashed for comparison. */
    baseline?: ReadonlyArray<number>;
    /** e.g. "last week". Names the baseline in the readout and the legend. */
    baselineLabel?: string;
    /** A limit drawn across the chart. Stretches above it are shaded and counted in the summary. */
    limit?: number;
    limitLabel?: string;
    unit?: string;
    format?: (value: number) => string;
    /** Minutes between readings. With it, the summary says how long the limit was crossed. */
    stepMinutes?: number;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { baselineLabel: "earlier", limitLabel: "Limit", unit: "", format: String, headingLevel: 3 },
);

const titleId = useId();
const gradientId = useId();
const focusIndex = ref<number | null>(null);
const isKeyboard = ref(false);
const heading = computed(() => headingTag(props.headingLevel));
const withUnit = (value: number) => `${props.format(value)}${props.unit ? ` ${props.unit}` : ""}`;

const model = computed(() =>
  seriesModel({
    points: props.points,
    baseline: props.baseline,
    limit: props.limit,
    stepMinutes: props.stepMinutes,
    withUnit,
  }),
);

const view = computed(() => {
  const chart = model.value;
  if (!chart) return null;
  const { points, trace, limit } = chart;
  const latest = points[points.length - 1];
  const end = trace.points[trace.points.length - 1];
  const limitY = limit === undefined ? 0 : trace.toY(limit);
  return {
    latest,
    middle: points[Math.floor((points.length - 1) / 2)],
    limitY,
    limitStyle: { insetBlockStart: `${(limitY / SERIES_HEIGHT) * PERCENT}%` },
    isLatestOver: limit !== undefined && latest.value > limit,
    dotStyle: {
      insetInlineStart: `${(end.x / SERIES_WIDTH) * PERCENT}%`,
      insetBlockStart: `${(end.y / SERIES_HEIGHT) * PERCENT}%`,
    },
    plotLabel: `${props.title}. ${chart.story} Latest ${withUnit(latest.value)} at ${latest.label}. Use the arrow keys to read each point.`,
  };
});

const tip = computed(() => {
  const chart = model.value;
  const index = focusIndex.value;
  if (!chart || index === null) return null;
  const shown = chart.points[index];
  const at = chart.trace.points[index];
  if (!shown || !at) return null;
  return {
    shown,
    at,
    side: at.x > SERIES_WIDTH / 2 ? "start" : "end",
    style: { insetInlineStart: `${(at.x / SERIES_WIDTH) * PERCENT}%` },
    earlier: chart.ghostLine && chart.baseline ? withUnit(chart.baseline[index]) : null,
  };
});

const announcement = computed(() => (isKeyboard.value && tip.value ? `${withUnit(tip.value.shown.value)} at ${tip.value.shown.label}` : ""));

const lastIndex = () => (model.value ? model.value.points.length - 1 : 0);
const clampIndex = (index: number) => Math.min(lastIndex(), Math.max(0, index));

function pick(event: PointerEvent) {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const ratio = (event.clientX - box.left) / (box.width || 1);
  isKeyboard.value = false;
  focusIndex.value = clampIndex(Math.round(ratio * lastIndex()));
}

function step(event: KeyboardEvent) {
  if (event.key === "Home") focusIndex.value = 0;
  else if (event.key === "End") focusIndex.value = lastIndex();
  else if (event.key in MOVES) focusIndex.value = clampIndex((focusIndex.value ?? lastIndex()) + MOVES[event.key]);
  else return;
  isKeyboard.value = true;
  event.preventDefault();
}

const clear = () => (focusIndex.value = null);
</script>

<template>
  <figure v-if="model && view" role="group" :aria-labelledby="titleId" class="pz-surface pz-series">
    <div class="pz-series__head">
      <div>
        <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
        <p class="pz-series__story">{{ model.story }}</p>
      </div>
      <div class="pz-series__now">
        <span class="pz-series__now-value">{{ withUnit(view.latest.value) }}</span>
        <span class="pz-widget__note">at {{ view.latest.label }}</span>
      </div>
    </div>

    <div
      class="pz-series__plot"
      tabindex="0"
      role="img"
      :aria-label="view.plotLabel"
      @pointermove="pick"
      @pointerleave="clear"
      @keydown="step"
      @blur="clear"
    >
      <svg class="pz-series__svg" :viewBox="`0 0 ${SERIES_WIDTH} ${SERIES_HEIGHT}`" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style="stop-color: var(--pz-primary); stop-opacity: 0.3" />
            <stop offset="1" style="stop-color: var(--pz-primary); stop-opacity: 0" />
          </linearGradient>
        </defs>
        <rect
          v-for="rect in model.breaches"
          :key="rect.key"
          class="pz-series__breach"
          :x="rect.x"
          :width="rect.width"
          :y="0"
          :height="SERIES_HEIGHT"
        />
        <path v-if="model.ghostLine" class="pz-series__ghost" :d="model.ghostLine" />
        <g class="pz-series__ink">
          <path :d="model.area" :fill="`url(#${gradientId})`" />
          <path class="pz-series__line" :d="model.line" />
        </g>
        <line v-if="model.limit !== undefined" class="pz-series__limit" :x1="0" :x2="SERIES_WIDTH" :y1="view.limitY" :y2="view.limitY" />
        <line v-if="tip" class="pz-series__cursor" :x1="tip.at.x" :x2="tip.at.x" :y1="0" :y2="SERIES_HEIGHT" />
      </svg>
      <span v-if="model.limit !== undefined" class="pz-series__limit-label" :style="view.limitStyle">{{ limitLabel }} {{ withUnit(model.limit) }}</span>
      <span class="pz-series__dot" :data-over="view.isLatestOver ? '' : undefined" :style="view.dotStyle" />
      <span v-if="tip" class="pz-series__tip" :data-side="tip.side" :style="tip.style"><strong>{{ withUnit(tip.shown.value) }}</strong> at {{ tip.shown.label }}<span v-if="tip.earlier !== null"> · {{ baselineLabel }} {{ tip.earlier }}</span></span>
    </div>

    <div class="pz-series__axis" aria-hidden="true">
      <span>{{ model.points[0].label }}</span>
      <span>{{ view.middle.label }}</span>
      <span>{{ view.latest.label }}</span>
    </div>
    <ul v-if="model.ghostLine || model.breaches.length" class="pz-series__legend">
      <li data-key="now">Now</li>
      <li v-if="model.ghostLine" data-key="ghost">{{ baselineLabel }}</li>
      <li v-if="model.breaches.length" data-key="breach">Over the limit</li>
    </ul>
    <p class="pz-sr" aria-live="polite">{{ announcement }}</p>
  </figure>
</template>
