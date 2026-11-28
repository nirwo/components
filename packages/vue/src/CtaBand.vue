<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";

/**
 * Closing call to action on a band of the primary colour. Use once, near the end of a page.
 * The `#actions` slot takes one or two actions. Kit buttons recolour themselves to read on the band.
 */
const props = withDefaults(
  defineProps<{
    headline: string;
    /** One sentence that removes the last doubt. The `#body` slot wins and takes inline content only. */
    body?: string;
    headingLevel?: HeadingLevel;
  }>(),
  { headingLevel: 2 },
);

const titleId = useId();
const tag = computed(() => headingTag(props.headingLevel));
</script>

<template>
  <section class="pz-section pz-cta" :aria-labelledby="titleId">
    <div class="pz-cta__inner">
      <div>
        <component :is="tag" :id="titleId" class="pz-section__title">{{ headline }}</component>
        <p v-if="body || $slots.body" class="pz-section__lede">
          <slot name="body">{{ body }}</slot>
        </p>
      </div>
      <div class="pz-cta__actions"><slot name="actions" /></div>
    </div>
  </section>
</template>
