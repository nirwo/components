<script setup lang="ts">
import { useId } from "vue";

import type { AccordionItem } from "./types/navigation";

/**
 * Stacked sections that expand in place, built on native details and summary.
 * Each item's body is the slot named after the item's id; the slot receives `{ item }`.
 * Emits `toggle` when a section opens or closes: the native event does not bubble out of the section.
 */
withDefaults(
  defineProps<{
    items: ReadonlyArray<AccordionItem>;
    /** Opening one section closes the others. */
    isSingleOpen?: boolean;
  }>(),
  { isSingleOpen: false },
);

const emit = defineEmits<{
  /** Fired after a section opens or closes, including one closed by opening another. */
  toggle: [payload: { id: string; isOpen: boolean }];
}>();

const groupName = useId();

function onToggle(id: string, event: Event) {
  emit("toggle", { id, isOpen: (event.currentTarget as HTMLDetailsElement).open });
}
</script>

<template>
  <div class="pz-accordion">
    <details
      v-for="item in items"
      :key="item.id"
      class="pz-accordion__item"
      :name="isSingleOpen ? groupName : undefined"
      :open="item.isDefaultOpen ? true : undefined"
      @toggle="onToggle(item.id, $event)"
    >
      <summary class="pz-accordion__summary">
        <span dir="auto">{{ item.title }}</span>
        <span class="pz-accordion__chevron" aria-hidden="true" />
      </summary>
      <div class="pz-accordion__body"><slot :name="item.id" :item="item" /></div>
    </details>
  </div>
</template>
