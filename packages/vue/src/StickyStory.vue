<script setup lang="ts">
import { computed, ref } from "vue";

import { useActiveStep } from "./composables/useActiveStep";
import { headingTag } from "./lib/heading";
import type { StickyStoryStep } from "./types/motion-scroll";

const TEXT_SELECTOR = ".pz-sticky-story__text";

/**
 * Scrollytelling section: the steps scroll past while the media for the current step stays pinned.
 * On narrow screens, and without script, it is a plain sequence of steps, each with its media.
 * The server and the first client render are the same markup with the first step current; the
 * cross-fade switches on with the first reading of the scroll position, in a single update.
 *
 * Each step's text is the slot named after its id (or its `content`), and its media is the slot
 * named `media-<id>`. Both receive `{ step, index }`.
 */
const props = withDefaults(
  defineProps<{
    /** Accessible name for the section, e.g. "How an episode gets made". */
    label: string;
    steps: ReadonlyArray<StickyStoryStep>;
    headingLevel?: 2 | 3 | 4;
    /** Side the pinned media sits on, on wide screens. */
    mediaSide?: "start" | "end";
  }>(),
  { headingLevel: 3, mediaSide: "end" },
);

const emit = defineEmits<{
  /** A different step reached the middle of the viewport, or received keyboard focus. */
  activeChange: [id: string, index: number];
}>();

const root = ref<HTMLElement | null>(null);
const story = useActiveStep(root, {
  selector: TEXT_SELECTOR,
  stepsKey: () => props.steps.map((step) => step.id).join(" "),
  onChange: (index) => {
    const step = props.steps[index];
    if (step) emit("activeChange", step.id, index);
  },
});
const { isEnhanced } = story;
/** Steps can be taken away while a later one is active; the last one left then takes over. */
const active = computed(() => Math.min(story.active.value, props.steps.length - 1));
</script>

<template>
  <section
    ref="root"
    class="pz-sticky-story"
    :aria-label="label"
    :data-media-side="mediaSide"
    :data-enhanced="isEnhanced ? '' : undefined"
    :style="{ '--pz-story-steps': steps.length }"
  >
    <div class="pz-sticky-story__grid">
      <div
        v-for="(step, index) in steps"
        :key="step.id"
        class="pz-sticky-story__step"
        data-step=""
        :data-active="index === active ? '' : undefined"
        :style="{ '--pz-story-row': index + 1 }"
      >
        <div class="pz-sticky-story__text" :data-index="index">
          <p v-if="step.eyebrow" class="pz-sticky-story__eyebrow">{{ step.eyebrow }}</p>
          <component :is="headingTag(headingLevel)" class="pz-sticky-story__title">{{ step.title }}</component>
          <div class="pz-sticky-story__body">
            <slot :name="step.id" :step="step" :index="index">{{ step.content }}</slot>
          </div>
        </div>
        <div class="pz-sticky-story__media">
          <div class="pz-sticky-story__frame">
            <slot :name="`media-${step.id}`" :step="step" :index="index" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
