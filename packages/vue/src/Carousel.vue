<script setup lang="ts">
import { useSlots } from "vue";

import CarouselFrame from "./CarouselFrame.vue";
import { slidesOf } from "./lib/motion-scroll-slides";
import type { CarouselProps } from "./types/motion-scroll";

/**
 * Slides on native scroll snapping, with buttons, position dots, arrow keys and optional autoplay.
 * Each child of the default slot is one slide; slides per view come from the
 * `--pz-carousel-per-view` custom property. Use `v-model` for the leading slide's index, or leave
 * it unbound and pass `defaultValue`. The `heading` slot sits beside the buttons.
 */
const props = defineProps<CarouselProps>();

const emit = defineEmits<{
  /** The leading slide's index, once scrolling has come to rest. */
  "update:modelValue": [index: number];
}>();

const slots = useSlots();
</script>

<template>
  <CarouselFrame v-bind="props" :slides="slidesOf(slots.default?.())" @update:model-value="emit('update:modelValue', $event)">
    <template v-if="slots.heading" #heading><slot name="heading" /></template>
  </CarouselFrame>
</template>
