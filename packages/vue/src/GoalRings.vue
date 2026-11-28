<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";

import type { GoalRing, WidgetHeadingLevel } from "./types/widgets";

const MAX_RINGS = 3;
const VIEW_SIZE = 120;
const CENTRE = VIEW_SIZE / 2;
const OUTER_RADIUS = 52;
const RING_STEP = 15;
const PATH_LENGTH = 100;
const PERCENT = 100;
const VIEW_BOX = `0 0 ${VIEW_SIZE} ${VIEW_SIZE}`;
const START_AT_TOP = `rotate(-90 ${CENTRE} ${CENTRE})`;

/** Up to three goals as concentric rings, each spelled out in a legend beside them. */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Two or three goals, drawn from the outer ring inwards. Any beyond three are left out. */
    goals: ReadonlyArray<GoalRing>;
    format?: (value: number) => string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  { format: (value: number) => String(value), headingLevel: 3, emptyText: "No goals set yet." },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));

const percentOf = (goal: GoalRing) => (goal.target > 0 ? Math.round((goal.value / goal.target) * PERCENT) : 0);

function noteOf(goal: GoalRing): string {
  const unit = goal.unit ? ` ${goal.unit}` : "";
  const reached = goal.value >= goal.target ? ", reached" : "";
  return `${props.format(goal.value)} of ${props.format(goal.target)}${unit}${reached}`;
}

const rings = computed(() =>
  props.goals.slice(0, MAX_RINGS).map((goal, index) => {
    const percent = percentOf(goal);
    const filled = Math.min(PATH_LENGTH, Math.max(0, percent));
    return {
      goal,
      percent,
      filled,
      radius: OUTER_RADIUS - index * RING_STEP,
      dashes: `${filled} ${PATH_LENGTH}`,
      turn: { "--pz-turn": index },
      note: noteOf(goal),
    };
  }),
);
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
    <p v-if="rings.length === 0" class="pz-widget__empty">{{ emptyText }}</p>
    <div v-else class="pz-rings__body">
      <svg class="pz-rings__plot" :viewBox="VIEW_BOX" aria-hidden="true">
        <g v-for="ring in rings" :key="ring.goal.id" :style="ring.turn">
          <circle class="pz-rings__track" :cx="CENTRE" :cy="CENTRE" :r="ring.radius" />
          <circle
            v-if="ring.filled > 0"
            class="pz-rings__arc"
            :cx="CENTRE"
            :cy="CENTRE"
            :r="ring.radius"
            :pathLength="PATH_LENGTH"
            :stroke-dasharray="ring.dashes"
            :transform="START_AT_TOP"
          />
        </g>
      </svg>
      <ul class="pz-rings__legend">
        <li v-for="ring in rings" :key="ring.goal.id" :style="ring.turn">
          <span class="pz-rings__key" aria-hidden="true" />
          <span class="pz-rings__label">{{ ring.goal.label }}</span>
          <span class="pz-rings__percent">{{ ring.percent }}%</span>
          <span class="pz-widget__note">{{ ring.note }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
