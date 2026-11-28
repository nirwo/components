<script setup lang="ts">
import { ref } from "vue";

import type { DockItem } from "./types/core";

const REACH_PX = 110;
const MAX_GROWTH = 0.4;

/**
 * Icon bar whose items grow as the pointer nears them.
 * Each item's icon is the slot named after the item's id; the slot receives `{ item }`.
 */
defineProps<{
  /** Accessible name for the bar, e.g. "Workspace". */
  label: string;
  items: ReadonlyArray<DockItem>;
  activeId?: string;
}>();

const emit = defineEmits<{
  /** An item was pressed. The payload is its id. */
  select: [id: string];
}>();

const bar = ref<HTMLElement | null>(null);

/** Scales each item by how near the pointer is; `null` puts every item back. */
function setScales(pointerX: number | null) {
  bar.value?.querySelectorAll<HTMLElement>(".pz-dock__item").forEach((item) => {
    if (pointerX === null) {
      item.style.removeProperty("--pz-scale");
      return;
    }
    const box = item.getBoundingClientRect();
    const distance = Math.abs(pointerX - (box.left + box.width / 2));
    const nearness = Math.max(0, 1 - distance / REACH_PX);
    item.style.setProperty("--pz-scale", String(1 + MAX_GROWTH * nearness));
  });
}
</script>

<template>
  <nav
    ref="bar"
    :aria-label="label"
    class="pz-dock"
    @pointermove="setScales($event.clientX)"
    @pointerleave="setScales(null)"
  >
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      class="pz-dock__item"
      :aria-label="item.label"
      :aria-current="item.id === activeId ? 'true' : undefined"
      @click="emit('select', item.id)"
    >
      <span class="pz-dock__tip" aria-hidden="true">{{ item.label }}</span>
      <slot :name="item.id" :item="item" />
    </button>
  </nav>
</template>
