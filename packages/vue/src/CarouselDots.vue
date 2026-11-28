<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

import type { CarouselLabel } from "./types/motion-scroll";

/** Width of one dot's hit area, the smallest comfortable touch target. Matches `--pz-carousel-dot`. */
const DOT_SIZE_PX = 44;

/**
 * One dot per resting position of a `Carousel`, with a marker that slides to the current one.
 * Dots never shrink below a touch target: when they cannot all fit, the position is shown as text. Private.
 */
const props = defineProps<{
  label: string;
  controls: string;
  count: number;
  index: number;
  getLabel: CarouselLabel;
  /** Text shown in place of the dots when they cannot all be a full touch target wide. */
  getPositionLabel: CarouselLabel;
}>();

const emit = defineEmits<{ select: [index: number] }>();

const nav = ref<HTMLElement | null>(null);
/** Whether every dot fits side by side at full size. True until measured. */
const hasRoom = ref(true);
let observer: ResizeObserver | null = null;

function measure() {
  if (nav.value) hasRoom.value = nav.value.clientWidth >= props.count * DOT_SIZE_PX;
}

onMounted(() => {
  if (!nav.value) return;
  observer = new ResizeObserver(measure);
  observer.observe(nav.value);
});
onBeforeUnmount(() => observer?.disconnect());
watch(() => props.count, measure, { flush: "post" });
</script>

<template>
  <div ref="nav" class="pz-carousel__nav">
    <div v-if="hasRoom" class="pz-carousel__dots" role="group" :aria-label="label" :style="{ '--pz-carousel-index': index }">
      <button
        v-for="dot in count"
        :key="dot"
        type="button"
        class="pz-carousel__dot"
        :aria-label="getLabel(dot, count)"
        :aria-controls="controls"
        :aria-current="dot - 1 === index ? 'true' : undefined"
        @click="emit('select', dot - 1)"
      />
      <span class="pz-carousel__mark" aria-hidden="true" />
    </div>
    <p v-else class="pz-carousel__position">{{ getPositionLabel(index + 1, count) }}</p>
  </div>
</template>
