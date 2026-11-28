<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import { subHeadingTag } from "./lib/sections-heading";
import type { FaqItem } from "./types/sections";

/**
 * Common questions with answers that open in place. Built on details and summary, so it works without script.
 * An answer is the item's `answer` text, or the slot named after the item's `id` for an answer with markup.
 */
const props = withDefaults(
  defineProps<{
    heading: string;
    /** The `#lede` slot wins and takes inline content only. */
    lede?: string;
    items: ReadonlyArray<FaqItem>;
    /** Close the open answer when another question is opened. */
    isExclusive?: boolean;
    headingLevel?: HeadingLevel;
  }>(),
  { isExclusive: false, headingLevel: 2 },
);

const titleId = useId();
const groupName = useId();
const tag = computed(() => headingTag(props.headingLevel));
const questionTag = computed(() => subHeadingTag(props.headingLevel));
</script>

<template>
  <section class="pz-section pz-faq" :aria-labelledby="titleId">
    <div class="pz-faq__layout">
      <div>
        <component :is="tag" :id="titleId" class="pz-section__title">{{ heading }}</component>
        <p v-if="lede || $slots.lede" class="pz-section__lede">
          <slot name="lede">{{ lede }}</slot>
        </p>
      </div>
      <div class="pz-faq__list">
        <details
          v-for="item in items"
          :key="item.id ?? item.question"
          class="pz-faq__item"
          :name="isExclusive ? groupName : undefined"
        >
          <summary class="pz-faq__question">
            <component :is="questionTag" class="pz-faq__heading" dir="auto">{{ item.question }}</component>
            <span class="pz-faq__sign" aria-hidden="true" />
          </summary>
          <div class="pz-faq__answer" dir="auto">
            <slot v-if="item.id" :name="item.id" :item="item">{{ item.answer }}</slot>
            <template v-else>{{ item.answer }}</template>
          </div>
        </details>
      </div>
    </div>
  </section>
</template>
