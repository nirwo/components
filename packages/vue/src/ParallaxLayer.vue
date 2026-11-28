<script setup lang="ts">
import { computed } from "vue";

const MAX_SPEED = 3;

/**
 * One layer of a `Parallax`. Movement is decoration: without scroll timelines, or with reduced
 * motion, it rests in place. Native attributes fall through to the element.
 */
const props = withDefaults(
  defineProps<{
    /**
     * How the layer moves against the page: 0 stays put, positive runs ahead (foreground), negative
     * lags behind (background). Kept between -3 and 3.
     */
    speed: number;
    /** A backdrop: fills the section, is hidden from assistive tech and ignores the pointer. */
    isDecorative?: boolean;
  }>(),
  { isDecorative: false },
);

const clamped = computed(() => Math.min(MAX_SPEED, Math.max(-MAX_SPEED, props.speed)));
</script>

<template>
  <div
    class="pz-parallax__layer"
    :data-decorative="isDecorative ? '' : undefined"
    :aria-hidden="isDecorative ? true : undefined"
    :style="{ '--pz-parallax-speed': clamped }"
  >
    <slot />
  </div>
</template>
