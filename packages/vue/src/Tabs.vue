<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";

import type { TabItem } from "./types/navigation";

/**
 * Tabs that switch panels of content. Arrow keys, Home and End move between tabs.
 * Each item's panel is the slot named after the item's id; the slot receives `{ item }`.
 * Use `v-model` for the selected id, or leave it unbound and pass `defaultValue`.
 */
const props = defineProps<{
  /** Accessible name for the tab list, e.g. "Episode sections". */
  label: string;
  items: ReadonlyArray<TabItem>;
  /** Id selected at first when `v-model` is not bound. Defaults to the first enabled tab. */
  defaultValue?: string;
  /** The selected id, as bound by `v-model`. While it is bound it is always what shows. */
  modelValue?: string;
}>();

const emit = defineEmits<{
  /** A tab was chosen by click or key. */
  "update:modelValue": [id: string];
}>();
const baseId = useId();
const list = ref<HTMLElement | null>(null);
const indicator = ref<{ offset: number; size: number } | null>(null);

const isSelectable = (id: string | undefined) => props.items.some((item) => item.id === id && !item.isDisabled);
const firstEnabledId = () => props.items.find((item) => !item.isDisabled)?.id;
const inner = ref(props.defaultValue);
/** Falls back to the first enabled tab when the chosen one is missing, removed or disabled. */
const selectedId = computed(() => {
  const chosen = props.modelValue ?? inner.value;
  return isSelectable(chosen) ? chosen : firstEnabledId();
});
/** Changes whenever a tab is added, removed or relabelled, all of which can move the indicator. */
const layoutKey = computed(() => props.items.map((item) => `${item.id}:${item.label}`).join("\n"));
const indicatorStyle = computed(() =>
  indicator.value ? { "--pz-x": `${indicator.value.offset}px`, "--pz-w": `${indicator.value.size}px` } : undefined,
);

function select(id: string) {
  // A bound value belongs to the parent: only ask for the change, so a parent that ignores it stays in charge.
  if (props.modelValue === undefined) inner.value = id;
  emit("update:modelValue", id);
}

/** Index of the next enabled tab in the given direction, wrapping around. */
function stepIndex(from: number, delta: number): number {
  const count = props.items.length;
  for (let offset = 1; offset <= count; offset += 1) {
    const index = (from + delta * offset + count * offset) % count;
    if (!props.items[index]?.isDisabled) return index;
  }
  return from;
}

/** Which tab a key press should move to, or -1 when the key is not a navigation key. */
function targetIndex(event: KeyboardEvent, from: number): number {
  const isRtl = getComputedStyle(event.currentTarget as HTMLElement).direction === "rtl";
  const forward = isRtl ? "ArrowLeft" : "ArrowRight";
  const backward = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === forward) return stepIndex(from, 1);
  if (event.key === backward) return stepIndex(from, -1);
  if (event.key === "Home") return stepIndex(-1, 1);
  if (event.key === "End") return stepIndex(props.items.length, -1);
  return -1;
}

function onKeyDown(event: KeyboardEvent) {
  const from = props.items.findIndex((item) => item.id === selectedId.value);
  const index = targetIndex(event, from);
  const next = props.items[index];
  if (!next) return;
  event.preventDefault();
  select(next.id);
  document.getElementById(`${baseId}-tab-${index}`)?.focus();
}

/** Follows the selected tab's position so the indicator can slide to it. */
function measure() {
  const tab = list.value?.querySelector<HTMLElement>('[aria-selected="true"]');
  indicator.value = tab ? { offset: tab.offsetLeft, size: tab.offsetWidth } : null;
}

let observer: ResizeObserver | null = null;
onMounted(() => {
  measure();
  if (!list.value) return;
  observer = new ResizeObserver(measure);
  observer.observe(list.value);
});
onBeforeUnmount(() => observer?.disconnect());
watch([selectedId, layoutKey], measure, { flush: "post" });
</script>

<template>
  <div class="pz-tabs">
    <div ref="list" role="tablist" :aria-label="label" class="pz-tabs__list" @keydown="onKeyDown">
      <span v-if="indicator" class="pz-tabs__indicator" :style="indicatorStyle" aria-hidden="true" />
      <button
        v-for="(item, index) in items"
        :id="`${baseId}-tab-${index}`"
        :key="item.id"
        type="button"
        role="tab"
        class="pz-tabs__tab"
        :aria-selected="item.id === selectedId"
        :aria-controls="`${baseId}-panel-${index}`"
        :tabindex="item.id === selectedId ? 0 : -1"
        :disabled="item.isDisabled"
        @click="select(item.id)"
      >
        {{ item.label }}
      </button>
    </div>
    <div
      v-for="(item, index) in items"
      :id="`${baseId}-panel-${index}`"
      :key="item.id"
      role="tabpanel"
      class="pz-tabs__panel"
      :aria-labelledby="`${baseId}-tab-${index}`"
      tabindex="0"
      :hidden="item.id !== selectedId"
    >
      <slot :name="item.id" :item="item" />
    </div>
  </div>
</template>
