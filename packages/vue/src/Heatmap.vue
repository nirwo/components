<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import {
  busiestOf,
  hasValidDate,
  mixOf,
  realDaysOf,
  scaleOf,
  toDate,
  totalOf,
  toWeeks,
  weekdayLabels,
} from "./lib/widgets-heatmap";

import type { HeatmapDay, WidgetHeadingLevel } from "./types/widgets";

/** Calendar grid of daily values, weeks as columns, with a per-week table for screen readers. */
const props = withDefaults(
  defineProps<{
    title: string;
    /** One entry per day, consecutive, oldest first. Reads best with up to about 26 weeks. Unreadable dates are skipped. */
    days: ReadonlyArray<HeatmapDay>;
    /** What a value counts, e.g. "listens". */
    unit: string;
    /** Number of intensity steps, including the empty one. */
    steps?: 4 | 5;
    /** 0 starts weeks on Sunday, 1 on Monday. */
    weekStartsOn?: 0 | 1;
    format?: (value: number) => string;
    locale?: string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  {
    steps: 5,
    weekStartsOn: 1,
    format: (value: number) => String(value),
    locale: "en-US",
    headingLevel: 3,
    emptyText: "No daily figures yet.",
  },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));
const dayLabel = computed(
  () => new Intl.DateTimeFormat(props.locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
);
const labelOf = (day: HeatmapDay) => dayLabel.value.format(toDate(day.date));

const validDays = computed(() => props.days.filter(hasValidDate));
const busiest = computed(() => (validDays.value.length ? busiestOf(validDays.value) : null));
const weeks = computed(() => (validDays.value.length ? toWeeks(validDays.value, props.weekStartsOn) : []));
const labels = computed(() => weekdayLabels(props.locale, props.weekStartsOn));
const scale = computed(() => scaleOf(props.steps));
const note = computed(() => {
  if (!busiest.value) return "";
  const peak = `${labelOf(busiest.value)} with ${props.format(busiest.value.value)}`;
  return `${props.unit} in ${validDays.value.length} days. Busiest: ${peak}.`;
});

/** Every square of the grid, column by column. */
const cells = computed(() => {
  const peak = busiest.value?.value ?? 0;
  return weeks.value.flatMap((week, column) =>
    week.map((day, row) => ({
      key: `${column}-${row}`,
      blank: day ? undefined : "",
      title: day ? `${labelOf(day)}: ${props.format(day.value)} ${props.unit}` : undefined,
      style: { "--pz-mix": day ? mixOf(day.value, peak, props.steps) : "0%" },
    })),
  );
});

/** One table row per week: its first day, its total and its busiest day. */
const tableRows = computed(() =>
  weeks.value.map((week) => {
    const real = realDaysOf(week);
    const top = busiestOf(real);
    return {
      key: real[0].date,
      start: labelOf(real[0]),
      total: props.format(totalOf(real)),
      busiest: `${labelOf(top)}, ${props.format(top.value)}`,
    };
  }),
);
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <template v-if="busiest">
      <div>
        <p class="pz-widget__figure">{{ format(totalOf(validDays)) }}</p>
        <p class="pz-widget__note">{{ note }}</p>
      </div>
      <div aria-hidden="true">
        <div class="pz-heat__grid" :style="{ '--pz-weeks': weeks.length }">
          <span v-for="(label, row) in labels" :key="row" class="pz-heat__weekday">{{ label }}</span>
          <span
            v-for="cell in cells"
            :key="cell.key"
            class="pz-heat__cell"
            :data-blank="cell.blank"
            :title="cell.title"
            :style="cell.style"
          />
        </div>
        <div class="pz-heat__legend">
          Less<span v-for="mix in scale" :key="mix" class="pz-heat__cell" :style="{ '--pz-mix': mix }" />More
        </div>
      </div>
      <div class="pz-sr">
        <table>
          <caption>
            {{ title }}, week by week
          </caption>
          <thead>
            <tr>
              <th scope="col">Week starting</th>
              <th scope="col">Total {{ unit }}</th>
              <th scope="col">Busiest day</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tableRows" :key="row.key">
              <th scope="row">{{ row.start }}</th>
              <td>{{ row.total }}</td>
              <td>{{ row.busiest }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <p v-else class="pz-widget__empty">{{ emptyText }}</p>
  </div>
</template>
