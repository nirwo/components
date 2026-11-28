<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import { incidentSummary, minutesIn, placeIncidents, windowLength } from "./lib/monitoring-incidents";
import type { PlacedIncident } from "./lib/monitoring-incidents";
import { clockTime, spanText, STATUS_LABEL } from "./lib/monitoring-status";
import StatusGlyph from "./StatusGlyph.vue";

import type { MonitorHeadingLevel, TimelineIncident } from "./types/monitoring";

const TICK_COUNT = 5;
const PERCENT_DIGITS = 2;
const PERCENT = 100;

/**
 * One track across a window of time, healthy unless an incident sits on it. Incidents are
 * numbered on the track and listed underneath; one still going on pulses at the "now" end.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Start of the window in minutes since midnight. May be negative for the previous day. */
    startMinutes: number;
    /** End of the window, which is "now" on the track. */
    endMinutes: number;
    incidents: ReadonlyArray<TimelineIncident>;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { headingLevel: 3 },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));
const span = computed(() => windowLength(props));
const placed = computed(() => placeIncidents(props.incidents, props));
const ongoing = computed(() => placed.value.find((incident) => incident.isOngoing));

const figure = computed(() => {
  const down = minutesIn(placed.value, "critical");
  const degraded = minutesIn(placed.value, "warn");
  const healthy = Math.max(0, PERCENT - ((down + degraded) / span.value) * PERCENT);
  return {
    percent: `${healthy.toFixed(PERCENT_DIGITS)}%`,
    note: `healthy · ${incidentSummary(placed.value, down, degraded).join(" · ")}`,
  };
});

const glyph = computed(() => {
  const now = ongoing.value;
  return now
    ? { status: now.status, label: `${STATUS_LABEL[now.status]} now` }
    : { status: "ok" as const, label: "Healthy now" };
});

const at = (minutes: number) => `${((minutes - props.startMinutes) / span.value) * PERCENT}%`;

const spans = computed(() =>
  placed.value.map((incident, index) => ({
    incident,
    style: {
      insetInlineStart: at(incident.from),
      inlineSize: `max(6px, ${((incident.to - incident.from) / span.value) * PERCENT}%)`,
      "--pz-index": index,
    },
  })),
);

const ticks = computed(() =>
  Array.from({ length: TICK_COUNT }, (_, index) =>
    index === TICK_COUNT - 1 ? "Now" : clockTime(props.startMinutes + (span.value * index) / (TICK_COUNT - 1)),
  ),
);

const listNote = (incident: PlacedIncident) =>
  `${STATUS_LABEL[incident.status]} · ${clockTime(incident.from)}–${incident.isOngoing ? "now" : clockTime(incident.to)} · ${spanText(incident.to - incident.from)}`;
</script>

<template>
  <div role="group" :aria-labelledby="titleId" class="pz-surface pz-widget pz-incidents">
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
      <StatusGlyph :status="glyph.status" :label="glyph.label" is-label-shown />
    </div>
    <div>
      <p class="pz-widget__figure">{{ figure.percent }}</p>
      <p class="pz-widget__note">{{ figure.note }}</p>
    </div>

    <div class="pz-incidents__track" aria-hidden="true">
      <span
        v-for="item in spans"
        :key="item.incident.id"
        class="pz-incidents__span"
        :data-status="item.incident.status"
        :data-ongoing="item.incident.isOngoing ? '' : undefined"
        :style="item.style"
      >
        <span class="pz-incidents__pin">{{ item.incident.number }}</span>
      </span>
      <span class="pz-incidents__now" />
    </div>
    <div class="pz-incidents__ticks" aria-hidden="true">
      <span v-for="(tick, index) in ticks" :key="index">{{ tick }}</span>
    </div>

    <ol v-if="placed.length > 0" class="pz-incidents__list">
      <li v-for="incident in placed" :key="incident.id" :data-status="incident.status">
        <span class="pz-incidents__number" aria-hidden="true">{{ incident.number }}</span>
        <span class="pz-incidents__title">{{ incident.title }}</span>
        <span class="pz-widget__note">{{ listNote(incident) }}</span>
      </li>
    </ol>
  </div>
</template>
