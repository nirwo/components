<script setup lang="ts">
import { computed, ref } from "vue";

import { useScrollProgress } from "./composables/useScrollProgress";
import type { ScrollProgressSource } from "./types/motion-scroll";

const DEFAULT_SIZE = 3;

/** Thin bar that fills as the page, or a scrolling container, is read. */
const props = withDefaults(
  defineProps<{
    /**
     * What is measured. `"page"` pins the bar to the top of the viewport. `"container"` follows the
     * nearest scrolling ancestor and sticks to its top: render the bar as that container's first child.
     */
    source?: ScrollProgressSource;
    /** Names the bar, e.g. "Reading progress", and makes it a real progressbar. Leave unset for decoration. */
    label?: string;
    /** Thickness in pixels. */
    size?: number;
  }>(),
  { source: "page", size: DEFAULT_SIZE },
);

const bar = ref<HTMLElement | null>(null);
const isAnnounced = computed(() => props.label !== undefined);
useScrollProgress(bar, { source: () => props.source, isAnnounced });

/** `aria-valuenow` starts at 0 and is then kept up to date on the element itself, once per frame. */
const semantics = computed(() =>
  isAnnounced.value
    ? { role: "progressbar", "aria-label": props.label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": 0 }
    : { "aria-hidden": true },
);
</script>

<template>
  <div
    ref="bar"
    class="pz-scroll-progress"
    :data-source="source"
    :style="{ '--pz-scroll-progress-size': `${size}px` }"
    v-bind="semantics"
  >
    <span class="pz-scroll-progress__track">
      <span class="pz-scroll-progress__fill" />
    </span>
  </div>
</template>
