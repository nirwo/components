<script setup lang="ts">
import { computed } from "vue";

import {
  arcPath,
  bandsFor,
  GAUGE_BAND_RADIUS,
  GAUGE_CENTRE_X,
  GAUGE_CENTRE_Y,
  GAUGE_PATH_LENGTH,
  GAUGE_RADIUS,
  GAUGE_START_DEGREES,
  GAUGE_SWEEP_DEGREES,
} from "./lib/monitoring-gauge";
import { isReading, STATUS_LABEL, statusForValue } from "./lib/monitoring-status";

import type { MonitorThresholds } from "./types/monitoring";

/** How far the needle stops short of the arc. */
const NEEDLE_GAP = 9;
const HUB_RADIUS = 3.5;
const DASH_DIGITS = 2;
const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;

/** A dial for one reading against its limits. The arc and needle swing to each new value. */
const props = withDefaults(
  defineProps<{
    /** What is measured, e.g. "CPU". Also the accessible name. */
    label: string;
    value: number;
    min?: number;
    max?: number;
    unit?: string;
    format?: (value: number) => string;
    /** Draws the warning and danger bands on the dial and colours the reading. */
    thresholds?: MonitorThresholds;
    /** One line under the dial, e.g. "8 cores, 3 throttled". */
    note?: string;
  }>(),
  { min: DEFAULT_MIN, max: DEFAULT_MAX, format: (reading: number) => String(Math.round(reading)) },
);

const track = arcPath(0, 1, GAUGE_RADIUS);

const gauge = computed(() => {
  const low = isReading(props.min) ? props.min : 0;
  const high = isReading(props.max) && props.max > low ? props.max : low + 1;
  const span = high - low;
  const hasReading = isReading(props.value);
  const clamped = hasReading ? Math.min(Math.max(props.value, low), high) : low;
  const fraction = (clamped - low) / span;
  const toFraction = (reading: number) => Math.min(Math.max((reading - low) / span, 0), 1);
  const status = statusForValue(hasReading ? props.value : null, props.thresholds);
  const shown = hasReading ? props.format(props.value) : "—";
  const text = `${shown}${props.unit && hasReading ? ` ${props.unit}` : ""}`;
  return {
    low,
    high,
    hasReading,
    clamped,
    status,
    shown,
    valueText: `${text}, ${STATUS_LABEL[status].toLowerCase()}`,
    bands: bandsFor(props.thresholds, toFraction)
      .filter((band) => band.to > band.from)
      .map((band) => ({ status: band.status, d: arcPath(band.from, band.to, GAUGE_BAND_RADIUS) })),
    rootStyle: { "--pz-gauge-turn": `${GAUGE_START_DEGREES + GAUGE_SWEEP_DEGREES * fraction}deg` },
    fillStyle: { strokeDasharray: `${(fraction * GAUGE_PATH_LENGTH).toFixed(DASH_DIGITS)} ${GAUGE_PATH_LENGTH}` },
  };
});
</script>

<template>
  <figure class="pz-gauge" :data-status="gauge.status" :style="gauge.rootStyle">
    <div
      class="pz-gauge__dial"
      role="meter"
      :aria-label="label"
      :aria-valuemin="gauge.low"
      :aria-valuemax="gauge.high"
      :aria-valuenow="gauge.hasReading ? gauge.clamped : undefined"
      :aria-valuetext="gauge.valueText"
    >
      <svg viewBox="0 0 100 82" aria-hidden="true" focusable="false">
        <path v-for="band in gauge.bands" :key="band.status" class="pz-gauge__band" :data-status="band.status" :d="band.d" />
        <path class="pz-gauge__track" :d="track" />
        <path class="pz-gauge__fill" :d="track" :pathLength="GAUGE_PATH_LENGTH" :style="gauge.fillStyle" />
        <g class="pz-gauge__needle">
          <line :x1="GAUGE_CENTRE_X" :y1="GAUGE_CENTRE_Y" :x2="GAUGE_CENTRE_X" :y2="GAUGE_CENTRE_Y - GAUGE_RADIUS + NEEDLE_GAP" />
          <circle :cx="GAUGE_CENTRE_X" :cy="GAUGE_CENTRE_Y" :r="HUB_RADIUS" />
        </g>
      </svg>
      <div class="pz-gauge__readout" aria-hidden="true">
        <span class="pz-gauge__value">{{ gauge.shown }}</span>
        <span v-if="unit && gauge.hasReading" class="pz-gauge__unit">{{ unit }}</span>
      </div>
    </div>
    <figcaption class="pz-gauge__caption">
      <span class="pz-label">{{ label }}</span>
      <span class="pz-gauge__state">{{ STATUS_LABEL[gauge.status] }}</span>
      <span v-if="note" class="pz-widget__note">{{ note }}</span>
    </figcaption>
  </figure>
</template>
