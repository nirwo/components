<script setup lang="ts">
import type { TimelineItem } from "./types/display";

/**
 * Dated events in order, joined by a line, with the current one called out.
 * An item's description is its `description` text, or the slot named after its id, which receives `{ item }`.
 */
withDefaults(
  defineProps<{
    /** Names the list, e.g. "Episode 48 history". */
    label: string;
    /** Events in the order they should be read. */
    items: ReadonlyArray<TimelineItem>;
    /** Text on the marker of the current item. */
    currentLabel?: string;
    emptyMessage?: string;
  }>(),
  { currentLabel: "Latest", emptyMessage: "Nothing has happened yet." },
);
</script>

<template>
  <p v-if="items.length === 0" class="pz-hint">{{ emptyMessage }}</p>
  <ol v-else class="pz-timeline" :aria-label="label">
    <li
      v-for="item in items"
      :key="item.id"
      class="pz-timeline__item"
      :aria-current="item.isCurrent ? 'true' : undefined"
    >
      <span class="pz-timeline__dot" :data-current="item.isCurrent ? '' : undefined" aria-hidden="true" />
      <p class="pz-timeline__when">
        <time :datetime="item.dateTime">{{ item.date }}</time>
        <span v-if="item.isCurrent" class="pz-badge" data-tone="spark">{{ currentLabel }}</span>
      </p>
      <p class="pz-timeline__title" dir="auto">{{ item.title }}</p>
      <div v-if="item.description || $slots[item.id]" class="pz-timeline__description">
        <slot :name="item.id" :item="item">{{ item.description }}</slot>
      </div>
    </li>
  </ol>
</template>
