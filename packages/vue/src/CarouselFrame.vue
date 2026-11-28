<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from "vue";

import CarouselControls from "./CarouselControls.vue";
import CarouselDots from "./CarouselDots.vue";
import { useAutoRotate } from "./composables/useAutoRotate";
import { useSnapCarousel } from "./composables/useSnapCarousel";
import { useStrandedFocus } from "./composables/useStrandedFocus";
import { carouselKeyTarget } from "./lib/motion-scroll-keys";
import { goToSlide, slideOf } from "./lib/motion-scroll-labels";
import type { CarouselFrameProps } from "./types/motion-scroll";

const DEFAULT_INTERVAL = 6000;

/** Everything a `Carousel` renders and does, given its slides one node each. Private: use `Carousel`. */
const props = withDefaults(defineProps<CarouselFrameProps>(), {
  interval: DEFAULT_INTERVAL,
  prevLabel: "Previous slide",
  nextLabel: "Next slide",
  pauseLabel: "Pause slide rotation",
  playLabel: "Start slide rotation",
  dotsLabel: "Choose a slide",
  getSlideLabel: slideOf,
  getDotLabel: goToSlide,
  getPositionLabel: slideOf,
});

const emit = defineEmits<{ "update:modelValue": [index: number] }>();

const root = ref<HTMLElement | null>(null);
const viewportId = useId();
const count = computed(() => props.slides.length);
const { viewport, index, perView, isReady, goTo } = useSnapCarousel(count, (settled) => {
  emit("update:modelValue", settled);
  void nextTick(() => returnToBound(settled));
});
/** The furthest the leading slide can go: the last position that still fills the view. */
const last = computed(() => Math.max(0, count.value - perView.value));
const current = computed(() => Math.min(index.value, last.value));

const { canRotate, isRotating, isUserPaused, toggle } = useAutoRotate(root, {
  isEnabled: () => props.hasAutoplay && last.value > 0,
  isPaused: () => props.isPaused,
  interval: () => props.interval,
  position: current,
  onTick: () => goTo(current.value >= last.value ? 0 : current.value + 1),
});
/** The pause button, offered only while there is something to pause. */
const rotationControl = computed(() =>
  canRotate.value
    ? { label: isUserPaused.value ? props.playLabel : props.pauseLabel, isPaused: isUserPaused.value }
    : undefined,
);

const takeStrandedFocus = useStrandedFocus(viewport);
const isOutOfView = (slideIndex: number) => slideIndex < current.value || slideIndex >= current.value + perView.value;

/** Moves the carousel when an arrow, Home or End key is meant for it. */
function steerByKey(event: KeyboardEvent) {
  const target = carouselKeyTarget(event, current.value, last.value);
  if (target === null) return;
  event.preventDefault();
  goTo(target);
}

/** A bound index the parent did not move is still where the carousel belongs: scroll back to it. */
function returnToBound(settled: number) {
  if (props.modelValue !== undefined && props.modelValue !== settled) goTo(props.modelValue);
}

onMounted(() => {
  if (props.defaultValue) goTo(props.defaultValue, true);
  if (props.modelValue !== undefined) goTo(props.modelValue);
});
watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) goTo(value);
  },
);
// A slide that scrolls out while it holds focus hands it to the slide now leading, so the keys keep working.
watch(
  [current, perView, isReady, count],
  () => {
    if (!takeStrandedFocus()) return;
    const leading = viewport.value?.children[current.value];
    if (leading instanceof HTMLElement) leading.focus({ preventScroll: true });
  },
  { flush: "post" },
);
</script>

<template>
  <section
    ref="root"
    class="pz-carousel"
    aria-roledescription="carousel"
    :aria-label="label"
    :data-rotating="isRotating ? '' : undefined"
    @keydown="steerByKey"
  >
    <div class="pz-carousel__bar">
      <div class="pz-carousel__heading">
        <slot name="heading">{{ heading }}</slot>
      </div>
      <CarouselControls
        :controls="viewportId"
        :prev-label="prevLabel"
        :next-label="nextLabel"
        :is-at-start="current === 0"
        :is-at-end="current >= last"
        :rotation="rotationControl"
        @step="goTo(current + $event)"
        @toggle="toggle"
      />
    </div>
    <div :id="viewportId" ref="viewport" class="pz-carousel__viewport" :aria-live="isRotating ? 'off' : 'polite'">
      <div
        v-for="(slide, slideIndex) in slides"
        :key="slideIndex"
        class="pz-carousel__slide"
        role="group"
        aria-roledescription="slide"
        :aria-label="getSlideLabel(slideIndex + 1, slides.length)"
        tabindex="-1"
        :inert="isReady && isOutOfView(slideIndex)"
      >
        <component :is="slide" />
      </div>
    </div>
    <CarouselDots
      :label="dotsLabel"
      :controls="viewportId"
      :count="isReady ? last + 1 : slides.length"
      :index="current"
      :get-label="getDotLabel"
      :get-position-label="getPositionLabel"
      @select="goTo"
    />
  </section>
</template>
