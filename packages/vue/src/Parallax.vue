<script setup lang="ts">
const DEFAULT_DEPTH = 32;

/**
 * Section whose layers drift at different speeds as it scrolls past, to give a hero or media block depth.
 * Put `ParallaxLayer`s in the default slot. Native attributes fall through to the element.
 */
withDefaults(
  defineProps<{
    /** Pixels a layer of speed 1 drifts either side of its resting place while the section crosses the viewport. */
    depth?: number;
    /** Cut layers off at the section's edge. Turn off to let them drift over neighbouring content. */
    isClipped?: boolean;
  }>(),
  { depth: DEFAULT_DEPTH, isClipped: true },
);
</script>

<template>
  <div class="pz-parallax" :data-clipped="isClipped ? '' : undefined" :style="{ '--pz-parallax-depth': `${depth}px` }">
    <slot />
  </div>
</template>
