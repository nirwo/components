<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";

import type { UptimeDayState, UptimeService, WidgetHeadingLevel } from "./types/widgets";

const PERCENT_DIGITS = 2;
const LEGEND: ReadonlyArray<{ state: UptimeDayState; label: string }> = [
  { state: "ok", label: "Fine" },
  { state: "degraded", label: "Degraded" },
  { state: "down", label: "Down" },
];

/** Status history panel: overall uptime, then a row of day bars per service with a written summary. */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Measured uptime across all services, 0 to 100. */
    uptimePercent: number;
    /** Completes "uptime ...", e.g. "over the last 30 days". */
    periodText: string;
    /** One row per service, days oldest first. */
    services: ReadonlyArray<UptimeService>;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  { headingLevel: 3, emptyText: "No services are being monitored yet." },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));

function summarise(days: ReadonlyArray<UptimeDayState>): string {
  const downCount = days.filter((day) => day === "down").length;
  const degradedCount = days.filter((day) => day === "degraded").length;
  if (downCount + degradedCount === 0) return `No incidents in ${days.length} days`;
  const parts = [downCount ? `${downCount} down` : "", degradedCount ? `${degradedCount} degraded` : ""];
  return `${parts.filter(Boolean).join(", ")} in ${days.length} days`;
}
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <div>
      <p class="pz-widget__figure">{{ uptimePercent.toFixed(PERCENT_DIGITS) }}%</p>
      <p class="pz-widget__note">uptime {{ periodText }}</p>
    </div>
    <p v-if="services.length === 0" class="pz-widget__empty">{{ emptyText }}</p>
    <ul class="pz-uptime__rows">
      <li v-for="service in services" :key="service.id">
        <div class="pz-uptime__meta">
          <span class="pz-uptime__name">{{ service.name }}</span>
          <span class="pz-widget__note">{{ summarise(service.days) }}</span>
        </div>
        <div class="pz-uptime__bars" aria-hidden="true">
          <span v-for="(day, index) in service.days" :key="index" class="pz-uptime__bar" :data-state="day" />
        </div>
      </li>
    </ul>
    <ul v-if="services.length > 0" class="pz-uptime__legend">
      <li v-for="entry in LEGEND" :key="entry.state">
        <span class="pz-uptime__bar" :data-state="entry.state" aria-hidden="true" />{{ entry.label }}
      </li>
    </ul>
  </div>
</template>
