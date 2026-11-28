<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";

/**
 * Opening section of a page: what the product is, the first action to take, and something to look at.
 * Slots: `#primary-action`, `#secondary-action`, `#media`, and `#lede` / `#note` in place of the text props.
 */
const props = withDefaults(
  defineProps<{
    headline: string;
    /** Supporting paragraph under the headline. The `#lede` slot wins and takes inline content only. */
    lede?: string;
    /** One short reassurance under the actions, e.g. what the free plan includes. The `#note` slot wins (inline content only). */
    note?: string;
    mediaPosition?: "start" | "end";
    headingLevel?: HeadingLevel;
  }>(),
  { mediaPosition: "end", headingLevel: 2 },
);

const titleId = useId();
const tag = computed(() => headingTag(props.headingLevel));
</script>

<template>
  <section class="pz-section pz-hero" :aria-labelledby="titleId">
    <div class="pz-hero__layout">
      <div class="pz-hero__text">
        <component :is="tag" :id="titleId" class="pz-section__title pz-hero__title">{{ headline }}</component>
        <p v-if="lede || $slots.lede" class="pz-section__lede">
          <slot name="lede">{{ lede }}</slot>
        </p>
        <div v-if="$slots['primary-action'] || $slots['secondary-action']" class="pz-hero__actions">
          <slot name="primary-action" />
          <slot name="secondary-action" />
        </div>
        <p v-if="note || $slots.note" class="pz-hero__note">
          <slot name="note">{{ note }}</slot>
        </p>
      </div>
      <div v-if="$slots.media" class="pz-hero__media" :data-position="mediaPosition">
        <div class="pz-hero__screen"><slot name="media" /></div>
      </div>
    </div>
  </section>
</template>
