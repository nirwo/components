<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import { isReading, STATUS_LABEL, statusForValue } from "./lib/monitoring-status";
import StatusGlyph from "./StatusGlyph.vue";

import type { MonitorHeadingLevel, MonitorStatus, MonitorThresholds, ResourceLine } from "./types/monitoring";

const PERCENT = 100;
const DEFAULT_WARN_PERCENT = 75;
const DEFAULT_CRITICAL_PERCENT = 90;

/** How full each resource is, against the warning and danger marks. Bars fill in on arrival and glide to new values. */
const props = withDefaults(
  defineProps<{
    title: string;
    lines: ReadonlyArray<ResourceLine>;
    /** In percent of capacity. Defaults to 75 and 90. */
    thresholds?: MonitorThresholds;
    format?: (value: number) => string;
    /** List the fullest first, so the one about to run out is on top. */
    isSortedByUse?: boolean;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { thresholds: () => ({ warn: DEFAULT_WARN_PERCENT, critical: DEFAULT_CRITICAL_PERCENT }), format: String, isSortedByUse: false, headingLevel: 3 },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));
const rootStyle = computed(() => ({
  "--pz-meter-warn": `${props.thresholds.warn}%`,
  "--pz-meter-critical": `${props.thresholds.critical}%`,
}));

function measure(line: ResourceLine) {
  const isMeasured = isReading(line.used) && isReading(line.capacity) && line.capacity > 0;
  const percent = isMeasured ? Math.min(Math.max((line.used / line.capacity) * PERCENT, 0), PERCENT) : 0;
  const status: MonitorStatus = isMeasured ? statusForValue(percent, props.thresholds) : "unknown";
  const rounded = Math.round(percent);
  const used = isReading(line.used) ? props.format(line.used) : "—";
  const capacity = isReading(line.capacity) ? props.format(line.capacity) : "—";
  return {
    line,
    percent,
    status,
    rounded,
    amounts: `${used} / ${capacity}${line.unit ? ` ${line.unit}` : ""}`,
    valueText: `${rounded}% used, ${STATUS_LABEL[status].toLowerCase()}`,
    fillStyle: { "--pz-fill": percent / PERCENT },
  };
}

const measured = computed(() => {
  const rows = props.lines.map(measure);
  if (props.isSortedByUse) rows.sort((a, b) => b.percent - a.percent);
  return rows;
});

const summary = computed(() => {
  const tight = measured.value.filter((row) => row.status !== "ok").map((row) => row.line.label);
  return tight.length ? `Running high: ${tight.join(", ")}` : "Everything has room to spare";
});
</script>

<template>
  <div role="group" :aria-labelledby="titleId" class="pz-surface pz-widget pz-meters" :style="rootStyle">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <p class="pz-widget__note">{{ summary }}</p>
    <ul class="pz-meters__list">
      <li v-for="(row, index) in measured" :key="row.line.id" :data-status="row.status" :style="{ '--pz-index': index }">
        <div class="pz-meters__meta">
          <span class="pz-meters__label"><StatusGlyph :status="row.status" :is-pulsing="false" />{{ row.line.label }}</span>
          <span class="pz-meters__value">{{ row.rounded }}%<span class="pz-widget__note">{{ ` ${row.amounts}` }}</span></span>
        </div>
        <div
          class="pz-meters__track"
          role="meter"
          :aria-label="row.line.label"
          :aria-valuemin="0"
          :aria-valuemax="PERCENT"
          :aria-valuenow="row.rounded"
          :aria-valuetext="row.valueText"
        >
          <span class="pz-meters__fill" :style="row.fillStyle" />
        </div>
      </li>
    </ul>
  </div>
</template>
