<script setup lang="ts">
import { computed } from "vue";

import { computeDonut, DONUT_PATH_LENGTH, DONUT_RADIUS, DONUT_VIEW_SIZE } from "./lib/display-donut";
import type { DonutSegment } from "./types/display";

/** Parts of a whole as a ring, with the total in the centre and every value written in the legend. */
const props = withDefaults(
  defineProps<{
    /** Names the chart, e.g. "Listens by app". */
    label: string;
    /** Two to five segments. Any beyond the fifth are added together into one "other" segment. */
    segments: ReadonlyArray<DonutSegment>;
    /** Short caption under the total in the centre. */
    totalLabel?: string;
    format?: (value: number) => string;
    otherLabel?: string;
    emptyMessage?: string;
  }>(),
  {
    totalLabel: "Total",
    format: (value: number) => String(value),
    otherLabel: "Other",
    emptyMessage: "No data yet.",
  },
);

const CENTRE = DONUT_VIEW_SIZE / 2;
const VIEW_BOX = `0 0 ${DONUT_VIEW_SIZE} ${DONUT_VIEW_SIZE}`;

const donut = computed(() => computeDonut(props.segments, props.otherLabel));
</script>

<template>
  <figure class="pz-donut">
    <figcaption class="pz-label">{{ label }}</figcaption>
    <p v-if="donut.arcs.length === 0" class="pz-hint">{{ emptyMessage }}</p>
    <div v-else class="pz-donut__body">
      <div class="pz-donut__ring">
        <svg class="pz-donut__svg" :viewBox="VIEW_BOX" aria-hidden="true">
          <circle
            v-for="arc in donut.arcs"
            :key="`${arc.label}-${arc.index}`"
            class="pz-donut__arc"
            :cx="CENTRE"
            :cy="CENTRE"
            :r="DONUT_RADIUS"
            :pathLength="DONUT_PATH_LENGTH"
            :stroke-dasharray="arc.dashArray"
            :stroke-dashoffset="arc.dashOffset"
            :style="{ '--pz-i': arc.index }"
          />
        </svg>
        <p class="pz-donut__centre">
          <span class="pz-donut__total">{{ format(donut.total) }}</span>
          <span class="pz-donut__total-label">{{ totalLabel }}</span>
        </p>
      </div>
      <ul class="pz-donut__legend">
        <li v-for="arc in donut.arcs" :key="`${arc.label}-${arc.index}`" class="pz-donut__item">
          <span class="pz-donut__swatch" :style="{ '--pz-i': arc.index }" aria-hidden="true" />
          <span class="pz-donut__name">{{ arc.label }}</span>
          <span class="pz-donut__value">{{ format(arc.value) }}</span>
          <span class="pz-donut__share">{{ arc.percent }}%</span>
        </li>
      </ul>
    </div>
  </figure>
</template>
