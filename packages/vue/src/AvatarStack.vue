<script setup lang="ts">
import { computed } from "vue";

import type { Person } from "./types/core";

const INITIALS_LENGTH = 2;

/** Overlapping faces. People without a photo get initials on a colour derived from the hue. */
const props = withDefaults(
  defineProps<{
    /** Accessible name for the group, e.g. "Guests". */
    label: string;
    people: ReadonlyArray<Person>;
    /** Show at most this many faces, then a "+N" count. */
    max?: number;
  }>(),
  { max: 4 },
);

const shown = computed(() => props.people.slice(0, props.max));
const hiddenCount = computed(() => props.people.length - shown.value.length);

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}
</script>

<template>
  <ul class="pz-avatars" :aria-label="label">
    <li v-for="(person, index) in shown" :key="index" :title="person.name" :style="{ '--pz-turn': index }">
      <img v-if="person.src" :src="person.src" alt="" />
      <span v-else aria-hidden="true">{{ initialsOf(person.name) }}</span>
      <span class="pz-sr">{{ person.name }}</span>
    </li>
    <li v-if="hiddenCount > 0" data-more="">
      <span aria-hidden="true">+{{ hiddenCount }}</span>
      <span class="pz-sr">and {{ hiddenCount }} more</span>
    </li>
  </ul>
</template>
