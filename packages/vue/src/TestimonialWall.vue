<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import type { Testimonial } from "./types/sections";

/**
 * What customers say, flowing down columns of uneven height, with one quote given the loudest voice.
 * A testimonial's avatar is the slot named after its `id`.
 */
const props = withDefaults(
  defineProps<{
    heading: string;
    /** The `#lede` slot wins and takes inline content only. */
    lede?: string;
    testimonials: ReadonlyArray<Testimonial>;
    headingLevel?: HeadingLevel;
  }>(),
  { headingLevel: 2 },
);

const titleId = useId();
const tag = computed(() => headingTag(props.headingLevel));
const ordered = computed(() => [
  ...props.testimonials.filter((testimonial) => testimonial.isFeatured),
  ...props.testimonials.filter((testimonial) => !testimonial.isFeatured),
]);
</script>

<template>
  <section class="pz-section pz-quotes" :aria-labelledby="titleId">
    <component :is="tag" :id="titleId" class="pz-section__title">{{ heading }}</component>
    <p v-if="lede || $slots.lede" class="pz-section__lede">
      <slot name="lede">{{ lede }}</slot>
    </p>
    <div class="pz-quotes__wall">
      <figure
        v-for="testimonial in ordered"
        :key="testimonial.id"
        class="pz-quotes__item"
        :data-featured="testimonial.isFeatured ? '' : undefined"
      >
        <blockquote class="pz-quotes__quote" dir="auto">{{ testimonial.quote }}</blockquote>
        <figcaption class="pz-quotes__by">
          <slot :name="testimonial.id" :item="testimonial" />
          <span>
            <span class="pz-quotes__name" dir="auto">{{ testimonial.name }}</span>
            <span v-if="testimonial.role" class="pz-quotes__role">{{ testimonial.role }}</span>
          </span>
        </figcaption>
      </figure>
    </div>
  </section>
</template>
