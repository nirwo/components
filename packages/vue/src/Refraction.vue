<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

import Button from "./Button.vue";
import { createPrismLight } from "./lib/prism-light";
import type { PrismLight } from "./lib/prism-light";
import type { RefractionBand } from "./types/motion-light";

const MAX_BANDS = 8;

/**
 * A beam goes into a glass prism and leaves as labelled bands: one thing in, several things out.
 * Use it once, as a page's opening picture. The light follows the pointer over the component, or
 * over the nearest ancestor with `data-pz-light-stage`. It is WebGL, stops off-screen, comes with
 * its own pause button and stands still under reduced motion; without WebGL a drawing takes its
 * place. It paints an opaque ground: on anything but the page, set `--pz-refraction-ground` to the
 * colour behind it. `--pz-refraction-height` sets its height and `--pz-refraction-reach` (a
 * percentage) lets the light run out to the left, behind a headline.
 */
const props = withDefaults(
  defineProps<{
    /** Describes the picture to assistive tech, such as "Formats made from one recording". */
    label: string;
    /** What the light splits into, top to bottom. Two to eight; more are left out. */
    bands: ReadonlyArray<RefractionBand>;
    /** Text of the button that stops the light. */
    pauseLabel?: string;
    /** Text of the same button while the light is stopped. */
    playLabel?: string;
  }>(),
  { pauseLabel: "Pause light", playLabel: "Play light" },
);

const root = ref<HTMLElement | null>(null);
const isPaused = ref(false);
const shown = computed(() => props.bands.slice(0, MAX_BANDS));
let light: PrismLight | null = null;

onMounted(() => {
  light = root.value && createPrismLight(root.value);
});
onBeforeUnmount(() => light?.destroy());
watch(isPaused, (next) => light?.setPaused(next));
</script>

<template>
  <figure ref="root" class="pz-refraction" :aria-label="label" :style="{ '--pz-n': shown.length }">
    <canvas class="pz-refraction__light" aria-hidden="true" />
    <div class="pz-refraction__glass" aria-hidden="true">
      <div class="pz-refraction__mark" />
      <svg class="pz-refraction__prism" viewBox="0 0 200 180">
        <line class="pz-refraction__ray" x1="-60" y1="112" x2="52" y2="96" />
        <path class="pz-refraction__body" d="M100 8 L192 168 H8 Z" />
        <path class="pz-refraction__inside" d="M52 96 L142 82 L152 100 Z" />
        <path class="pz-refraction__edge" d="M100 8 L8 168" />
      </svg>
    </div>
    <ul class="pz-refraction__bands">
      <li
        v-for="(band, index) in shown"
        :key="band.id"
        class="pz-refraction__band"
        :data-tone="band.tone"
        :style="{ '--pz-i': index }"
      >
        <span>{{ band.label }}</span>
        <small v-if="band.detail">{{ band.detail }}</small>
      </li>
    </ul>
    <div class="pz-refraction__pause">
      <Button variant="quiet" size="sm" @click="isPaused = !isPaused">{{ isPaused ? playLabel : pauseLabel }}</Button>
    </div>
  </figure>
</template>
