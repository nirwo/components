<script setup lang="ts">
import { computed, ref } from "vue";

import { useIsOnScreen } from "./composables/useIsOnScreen";

const DEFAULT_DURATION_S = 6;

/**
 * A card frame with a bead of spark light travelling around its border, for the one item that is
 * live or selected. The frame follows the card's corner radius: set `border-radius` (or
 * `--pz-beam-radius`) on it. The lap stops while off-screen, while the tab is hidden, and under
 * reduced motion, where the lit edge simply stays put.
 */
const props = withDefaults(
  defineProps<{
    /** Runs the bead of light. Off, the frame is a plain line. Use it to mark the one live thing. */
    isActive?: boolean;
    /** Seconds for one lap of the border. */
    duration?: number;
  }>(),
  { isActive: true, duration: DEFAULT_DURATION_S },
);

const root = ref<HTMLElement | null>(null);
const isOnScreen = useIsOnScreen(root);
const vars = computed(() => ({ "--pz-beam-duration": `${props.duration}s` }));
</script>

<template>
  <div
    ref="root"
    class="pz-beam"
    :data-active="isActive ? '' : undefined"
    :data-paused="isOnScreen ? undefined : ''"
    :style="vars"
  >
    <span class="pz-beam__glow" aria-hidden="true" />
    <div class="pz-beam__body"><slot /></div>
    <span class="pz-beam__ring" aria-hidden="true" />
  </div>
</template>
