<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import { initialsOf } from "./lib/widgets-initials";

import type { LeaderboardEntry, WidgetHeadingLevel } from "./types/widgets";

/** Ranked list with scores and how far each entry moved. The viewer's own row is highlighted. */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Already sorted, best first. */
    entries: ReadonlyArray<LeaderboardEntry>;
    /** What the score counts, e.g. "listens". Read out after each score. */
    scoreUnit: string;
    formatScore?: (score: number) => string;
    headingLevel?: WidgetHeadingLevel;
    emptyText?: string;
  }>(),
  { formatScore: (score: number) => String(score), headingLevel: 3, emptyText: "No rankings yet." },
);

const titleId = useId();
const heading = computed(() => headingTag(props.headingLevel));

function describeMovement(movement: number) {
  const places = Math.abs(movement) === 1 ? "place" : "places";
  if (movement > 0) return { direction: "up", shown: String(movement), spoken: `up ${movement} ${places}` };
  if (movement < 0) return { direction: "down", shown: String(-movement), spoken: `down ${-movement} ${places}` };
  return { direction: "flat", shown: "", spoken: "no change" };
}

const rows = computed(() =>
  props.entries.map((entry, index) => ({
    entry,
    rank: index + 1,
    initials: initialsOf(entry.name),
    movement: describeMovement(entry.movement),
    score: props.formatScore(entry.score),
  })),
);
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
      <span class="pz-widget__note">Ranked by {{ scoreUnit }}</span>
    </div>
    <p v-if="entries.length === 0" class="pz-widget__empty">{{ emptyText }}</p>
    <ol class="pz-board__list">
      <li
        v-for="row in rows"
        :key="row.entry.id"
        class="pz-board__row"
        :aria-current="row.entry.isViewer ? 'true' : undefined"
      >
        <span class="pz-board__rank">{{ row.rank }}</span>
        <span class="pz-initials" aria-hidden="true" :style="{ '--pz-turn': row.rank }">{{ row.initials }}</span>
        <span class="pz-board__name" dir="auto">{{ row.entry.name }}{{ row.entry.isViewer ? " (you)" : "" }}</span>
        <span class="pz-trend" :data-direction="row.movement.direction">
          <span aria-hidden="true">{{ row.movement.shown }}</span>
          <span class="pz-sr">{{ row.movement.spoken }}</span>
        </span>
        <span class="pz-board__score">{{ row.score }}</span>
      </li>
    </ol>
  </div>
</template>
