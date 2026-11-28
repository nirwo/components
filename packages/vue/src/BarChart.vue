<script setup lang="ts">
import { computed } from "vue";

import type { BarChartItem } from "./types/display";

/** Vertical bars for a small series, with a value on every bar and a table for screen readers. */
const props = withDefaults(
  defineProps<{
    /** Names the chart, e.g. "Listens per episode". */
    label: string;
    data: ReadonlyArray<BarChartItem>;
    format?: (value: number) => string;
    /** Heading of the category column in the screen reader table. */
    categoryHeader?: string;
    /** Heading of the value column in the screen reader table. */
    valueHeader?: string;
    /** Text added to the current bar for screen readers. */
    currentLabel?: string;
    emptyMessage?: string;
  }>(),
  {
    format: (value: number) => String(value),
    categoryHeader: "Item",
    valueHeader: "Value",
    currentLabel: "current",
    emptyMessage: "No data yet.",
  },
);

const peak = computed(() => Math.max(0, ...props.data.map((item) => item.value)) || 1);
const columns = computed(() => ({ "--pz-n": props.data.length }));
const barStyle = (item: BarChartItem) => ({ "--pz-v": Math.max(0, item.value) / peak.value });
const rowName = (item: BarChartItem) => (item.isCurrent ? `${item.label} (${props.currentLabel})` : item.label);
/** An empty attribute when the flag is on, no attribute when it is off. */
const flag = (isOn: boolean | undefined) => (isOn ? "" : undefined);
</script>

<template>
  <figure class="pz-bars">
    <figcaption class="pz-label">{{ label }}</figcaption>
    <p v-if="data.length === 0" class="pz-hint">{{ emptyMessage }}</p>
    <template v-else>
      <div class="pz-bars__plot" :style="columns" aria-hidden="true">
        <div v-for="(item, index) in data" :key="`${item.label}-${index}`" class="pz-bars__col">
          <span class="pz-bars__value">{{ format(item.value) }}</span>
          <span class="pz-bars__bar" :data-current="flag(item.isCurrent)" :style="barStyle(item)" />
        </div>
      </div>
      <div class="pz-bars__axis" :style="columns" aria-hidden="true">
        <span
          v-for="(item, index) in data"
          :key="`${item.label}-${index}`"
          class="pz-bars__tick"
          :data-current="flag(item.isCurrent)"
        >
          {{ item.label }}
        </span>
      </div>
      <div class="pz-sr">
        <table>
          <caption>
            {{ label }}
          </caption>
          <thead>
            <tr>
              <th scope="col">{{ categoryHeader }}</th>
              <th scope="col">{{ valueHeader }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data" :key="`${item.label}-${index}`">
              <th scope="row">{{ rowName(item) }}</th>
              <td>{{ format(item.value) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </figure>
</template>
