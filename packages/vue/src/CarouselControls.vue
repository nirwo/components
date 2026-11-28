<script setup lang="ts">
import type { CarouselRotationControl } from "./types/motion-scroll";

const CHEVRON = "M9 5l7 7-7 7";
const PAUSE = "M8 5v14M16 5v14";
const PLAY = "M8 5l11 7-11 7z";

/** Pause, previous and next buttons of a `Carousel`. The pause button comes first, as the ARIA pattern asks. Private. */
defineProps<{
  /** Id of the slide viewport these buttons move. */
  controls: string;
  prevLabel: string;
  nextLabel: string;
  isAtStart: boolean;
  isAtEnd: boolean;
  /** Present only when the carousel rotates on its own. */
  rotation?: CarouselRotationControl;
}>();

const emit = defineEmits<{
  /** Previous (-1) or next (1) was pressed. */
  step: [delta: number];
  /** The pause or play button was pressed. */
  toggle: [];
}>();
</script>

<template>
  <div class="pz-carousel__controls">
    <button v-if="rotation" type="button" class="pz-carousel__btn" :aria-label="rotation.label" @click="emit('toggle')">
      <svg class="pz-carousel__icon" :data-icon="rotation.isPaused ? 'play' : 'pause'" viewBox="0 0 24 24" aria-hidden="true">
        <path :d="rotation.isPaused ? PLAY : PAUSE" />
      </svg>
    </button>
    <button
      type="button"
      class="pz-carousel__btn"
      :aria-label="prevLabel"
      :aria-controls="controls"
      :aria-disabled="isAtStart"
      @click="emit('step', -1)"
    >
      <svg class="pz-carousel__icon" data-icon="prev" viewBox="0 0 24 24" aria-hidden="true"><path :d="CHEVRON" /></svg>
    </button>
    <button
      type="button"
      class="pz-carousel__btn"
      :aria-label="nextLabel"
      :aria-controls="controls"
      :aria-disabled="isAtEnd"
      @click="emit('step', 1)"
    >
      <svg class="pz-carousel__icon" data-icon="next" viewBox="0 0 24 24" aria-hidden="true"><path :d="CHEVRON" /></svg>
    </button>
  </div>
</template>
