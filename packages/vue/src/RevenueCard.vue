<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { headingTag } from "./lib/heading";
import { CHART_HEIGHT, CHART_WIDTH, chartOf, describeRevenueChange } from "./lib/widgets-revenue";

import type { RevenueRange, WidgetHeadingLevel } from "./types/widgets";

const MIN_POINTS = 2;
const VIEW_BOX = `0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`;

/**
 * Headline amount with its change on the previous period, a range switch and an area chart of the series.
 * Use `v-model` for the selected range's value, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    ranges: ReadonlyArray<RevenueRange>;
    /** Range selected at first when `v-model` is not bound. Defaults to the first range. */
    defaultValue?: string;
    format?: (amount: number) => string;
    /** Visible label for the range switch. */
    rangeLabel?: string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
    /** The selected range's value, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: string;
  }>(),
  {
    format: (amount: number) => String(amount),
    rangeLabel: "Period",
    headingLevel: 3,
    emptyText: "No figures for this period yet.",
  },
);

const emit = defineEmits<{
  /** A range was chosen. */
  "update:modelValue": [value: string];
}>();
const titleId = useId();
const switchName = useId();
const chosen = useControlled(
  () => props.modelValue,
  props.defaultValue ?? props.ranges[0]?.value,
  (next: string) => emit("update:modelValue", next),
);
const heading = computed(() => headingTag(props.headingLevel));

const range = computed(() => props.ranges.find((candidate) => candidate.value === chosen.value) ?? props.ranges[0]);
const rangeSwitch = ref<HTMLElement | null>(null);
const resync = useNativeSync(rangeSwitch, (radio) => radio.value === range.value?.value);
const change = computed(() => (range.value ? describeRevenueChange(range.value) : null));
const chart = computed(() => (range.value && range.value.series.length >= MIN_POINTS ? chartOf(range.value.series) : null));
const chartLabel = computed(() => {
  if (!range.value || !chart.value) return undefined;
  const summary = `${props.title} across the last ${range.value.label}.`;
  return `${summary} Lowest ${props.format(chart.value.low)}, highest ${props.format(chart.value.high)}.`;
});
const switchStyle = computed(() => ({
  "--pz-n": props.ranges.length,
  "--pz-i": Math.max(0, props.ranges.findIndex((option) => option.value === range.value?.value)),
}));

function choose(next: string) {
  chosen.value = next;
  resync();
}
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <div v-if="range && change" aria-live="polite">
      <p class="pz-widget__figure">{{ format(range.amount) }}</p>
      <p class="pz-trend" :data-direction="change.direction">{{ change.text }}</p>
    </div>
    <figure v-if="chart" class="pz-revenue__chart">
      <div role="img" :aria-label="chartLabel">
        <!-- Keyed by its line, so a new period draws itself in. -->
        <svg :key="chart.line" :viewBox="VIEW_BOX" preserveAspectRatio="none" aria-hidden="true">
          <path class="pz-revenue__area" :d="chart.area" />
          <path class="pz-revenue__line" :d="chart.line" />
        </svg>
      </div>
      <figcaption class="pz-revenue__scale" aria-hidden="true">
        <span>Lowest {{ format(chart.low) }}</span>
        <span>Highest {{ format(chart.high) }}</span>
      </figcaption>
    </figure>
    <p v-else class="pz-widget__empty">{{ emptyText }}</p>
    <fieldset v-if="range" ref="rangeSwitch" class="pz-seg">
      <legend class="pz-label">{{ rangeLabel }}</legend>
      <div class="pz-seg__track" :style="switchStyle">
        <span class="pz-seg__thumb" aria-hidden="true" />
        <label v-for="option in ranges" :key="option.value" class="pz-seg__option">
          <input
            type="radio"
            :name="switchName"
            :value="option.value"
            :checked="option.value === range.value"
            @change="choose(option.value)"
          />{{ option.label }}
        </label>
      </div>
    </fieldset>
  </div>
</template>
