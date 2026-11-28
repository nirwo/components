<script setup lang="ts">
import { computed, ref } from "vue";

import { useIsOnScreen } from "./composables/useIsOnScreen";
import { clamp } from "./lib/motion-pointer";

const DEFAULT_INTENSITY = 0.7;
const RAYS = ["hue", "warm", "cool", "spark"] as const;

/**
 * A slow backdrop of drifting light for a hero: the hue, its two neighbours and a trace of spark.
 * Decorative and hidden from assistive tech. Text stays readable because the light is held near
 * the ground's own lightness (pale in light mode, deep in dark mode), so `--pz-ink` and
 * `--pz-ink-soft` keep at least 4.5:1 on the brightest point at full intensity. The drift stops
 * while off-screen, while the tab is hidden, and under reduced motion.
 * The default slot is the content to sit in front of the light, such as a hero.
 */
const props = withDefaults(
  defineProps<{
    /** Stops the drift where it is. Give people a control for this: the loop never ends by itself. */
    isPaused?: boolean;
    /** Strength of the light from 0 (off) to 1 (full). It only fades the light; see the note on contrast. */
    intensity?: number;
  }>(),
  { isPaused: false, intensity: DEFAULT_INTENSITY },
);

const root = ref<HTMLElement | null>(null);
const isOnScreen = useIsOnScreen(root);
const vars = computed(() => ({ "--pz-aurora-intensity": clamp(props.intensity, 0, 1) }));
</script>

<template>
  <div ref="root" class="pz-aurora" :data-paused="isPaused || !isOnScreen ? '' : undefined" :style="vars">
    <div class="pz-aurora__light" aria-hidden="true">
      <span v-for="ray in RAYS" :key="ray" class="pz-aurora__ray" :data-ray="ray" />
    </div>
    <div v-if="$slots.default" class="pz-aurora__content"><slot /></div>
  </div>
</template>
