<script setup lang="ts" generic="T">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";

import { prefersReducedMotion } from "./composables/usePrefersReducedMotion";
import { mergeEntries, playFlip, readBoxes } from "./lib/motion-entrance-list";
import type { Box } from "./composables/flip";
import type { ListEntry } from "./lib/motion-entrance-list";
import type { AnimatedListSlotProps } from "./types/motion-entrance";

/** A little longer than `--pz-duration-fast`, the length of the exit. */
const EXIT_MS = 200;

/**
 * A list whose items glide to their new places when the array changes, and enter and leave
 * gracefully. DOM order always matches the array, so focus and reading order stay true.
 * The default slot draws one item and receives `{ item, index }`.
 */
const props = withDefaults(
  defineProps<{
    items: ReadonlyArray<T>;
    /** A stable id for each item. Motion follows the id, not the position. */
    getKey: (item: T) => string;
    /** `ol` when the order carries meaning (a queue, a ranking), `ul` otherwise. */
    as?: "ul" | "ol";
    /** Accessible name for the list. */
    label?: string;
    /** Class for each list item element. */
    itemClass?: string;
  }>(),
  { as: "ul", label: undefined, itemClass: undefined },
);

defineSlots<{ default?(slotProps: AnimatedListSlotProps<T>): unknown }>();

const list = ref<HTMLElement | null>(null);
const entries = shallowRef<ReadonlyArray<ListEntry<T>>>(mergeEntries([], props.items, props.getKey));
const exitTimers = new Map<string, ReturnType<typeof setTimeout>>();
let boxes: Map<string, Box> | null = null;
let sizeObserver: ResizeObserver | null = null;
let focusedBefore: HTMLElement | null = null;

/** Each entry with its position among the items that are staying. */
const rows = computed(() => {
  let position = -1;
  return entries.value.map((entry) => {
    if (!entry.isLeaving) position += 1;
    return { entry, index: Math.max(position, 0) };
  });
});

function removeLeaving(key: string) {
  exitTimers.delete(key);
  entries.value = entries.value.filter((entry) => !(entry.isLeaving && entry.key === key));
}

/** Drops each leaving entry once its exit has had time to finish. */
function scheduleExits() {
  for (const entry of entries.value) {
    if (entry.isLeaving && !exitTimers.has(entry.key)) {
      exitTimers.set(entry.key, setTimeout(() => removeLeaving(entry.key), EXIT_MS));
    }
    if (!entry.isLeaving && exitTimers.has(entry.key)) {
      clearTimeout(exitTimers.get(entry.key));
      exitTimers.delete(entry.key);
    }
  }
}

/** Vue moves reordered items in the DOM, which drops focus; remember it so it can be given back. */
function rememberFocus() {
  const active = document.activeElement;
  focusedBefore = active instanceof HTMLElement && list.value?.contains(active) ? active : null;
}

function restoreFocus() {
  const target = focusedBefore;
  focusedBefore = null;
  if (!target || !list.value?.contains(target) || document.activeElement === target) return;
  target.focus({ preventScroll: true });
}

/** A resize or reflow moves items without changing the entries, so their places are measured again. */
function watchSizes(element: HTMLElement) {
  sizeObserver?.disconnect();
  sizeObserver = new ResizeObserver(() => {
    boxes = readBoxes(element);
  });
  sizeObserver.observe(element);
  for (const item of element.children) sizeObserver.observe(item);
}

/** Plays the FLIP from where the items really were just before the entries changed. */
function flip() {
  const element = list.value;
  if (!element) return;
  restoreFocus();
  const isAnimated = boxes !== null && !prefersReducedMotion();
  boxes = playFlip(element, boxes ?? new Map(), isAnimated);
  watchSizes(element);
}

// Spreading reads every index, so replacing the array and changing it in place both count.
watch(
  () => [...props.items],
  (items) => {
    rememberFocus();
    entries.value = mergeEntries(entries.value, items, props.getKey);
  },
);
watch(entries, scheduleExits);
watch(entries, flip, { flush: "post" });
onMounted(flip);
onBeforeUnmount(() => {
  sizeObserver?.disconnect();
  exitTimers.forEach((timer) => clearTimeout(timer));
});
</script>

<template>
  <component :is="as" ref="list" class="pz-alist" :aria-label="label" tabindex="-1">
    <li
      v-for="row in rows"
      :key="row.entry.key"
      :class="['pz-alist__item', itemClass]"
      :data-key="row.entry.key"
      :data-leaving="row.entry.isLeaving ? '' : undefined"
      :aria-hidden="row.entry.isLeaving ? true : undefined"
    >
      <slot :item="row.entry.item" :index="row.index" />
    </li>
  </component>
</template>
