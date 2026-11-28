<script setup lang="ts">
import { computed } from "vue";

/**
 * Endless horizontal strip. Pauses on hover and becomes a plain scroll row with reduced motion.
 * Non-interactive content only: the default slot is rendered twice to make the loop seamless.
 */
const props = withDefaults(
  defineProps<{
    /** Seconds for one full loop. */
    duration?: number;
    gap?: number;
  }>(),
  { duration: 30, gap: 12 },
);

const marqueeStyle = computed(() => ({ "--pz-duration": `${props.duration}s`, "--pz-gap": `${props.gap}px` }));
</script>

<template>
  <div class="pz-marquee" :style="marqueeStyle">
    <div class="pz-marquee__track">
      <div class="pz-marquee__group"><slot /></div>
      <div class="pz-marquee__group" aria-hidden="true"><slot /></div>
    </div>
  </div>
</template>
