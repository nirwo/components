<script setup lang="ts">
import { computed } from "vue";

import Button from "./Button.vue";
import { useControlled } from "./composables/useControlled";
import { FIRST_PAGE, GAP, pageEntries } from "./lib/navigation-pages";

/**
 * Move through a long list one page at a time, or jump to a page.
 * Use `v-model` for the current page (from 1), or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    /** Total number of pages. */
    count: number;
    /** Page shown at first when `v-model` is not bound. */
    defaultValue?: number;
    /** Pages shown on each side of the current one. */
    siblingCount?: number;
    /** Accessible name for the landmark. */
    label?: string;
    /** The current page, as bound by `v-model`. While it is bound it is always what shows. */
    modelValue?: number;
  }>(),
  { defaultValue: FIRST_PAGE, siblingCount: 1, label: "Pagination" },
);

const emit = defineEmits<{
  /** Another page was asked for. */
  "update:modelValue": [page: number];
}>();
const model = useControlled(() => props.modelValue, props.defaultValue, (next) => emit("update:modelValue", next));
const current = computed(() => Math.min(Math.max(model.value, FIRST_PAGE), props.count));
const entries = computed(() =>
  pageEntries({ count: props.count, current: current.value, siblingCount: props.siblingCount }),
);

function goTo(page: number) {
  model.value = page;
}

function goPrevious() {
  if (current.value > FIRST_PAGE) goTo(current.value - 1);
}

function goNext() {
  if (current.value < props.count) goTo(current.value + 1);
}
</script>

<template>
  <nav v-if="count >= FIRST_PAGE" :aria-label="label" class="pz-pagination">
    <Button variant="quiet" size="sm" :aria-disabled="current === FIRST_PAGE" @click="goPrevious">Previous</Button>
    <ol class="pz-pagination__list">
      <li v-for="(entry, index) in entries" :key="entry === GAP ? `${GAP}-${index}` : entry">
        <span v-if="entry === GAP" class="pz-pagination__gap">
          <span aria-hidden="true">…</span>
          <span class="pz-sr">More pages</span>
        </span>
        <button
          v-else
          type="button"
          class="pz-pagination__page"
          :aria-label="`Page ${entry}`"
          :aria-current="entry === current ? 'page' : undefined"
          @click="goTo(entry)"
        >
          {{ entry }}
        </button>
      </li>
    </ol>
    <Button variant="quiet" size="sm" :aria-disabled="current === count" @click="goNext">Next</Button>
  </nav>
</template>
