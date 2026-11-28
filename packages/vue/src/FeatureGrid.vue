<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import { subHeadingTag } from "./lib/sections-heading";
import type { FeatureItem } from "./types/sections";

const WIDE_COLUMNS = 2;

/**
 * What the product does: one leading feature set large, the rest as a quiet ruled list beside it.
 * A feature's icon is the slot named after its `id`. Give the icon aria-hidden; the title carries the meaning.
 */
const props = withDefaults(
  defineProps<{
    heading: string;
    /** The `#lede` slot wins and takes inline content only. */
    lede?: string;
    /** Three to six features. The first one is shown larger, so put the most important first. */
    features: ReadonlyArray<FeatureItem>;
    headingLevel?: HeadingLevel;
  }>(),
  { headingLevel: 2 },
);

const titleId = useId();
const tag = computed(() => headingTag(props.headingLevel));
const itemTag = computed(() => subHeadingTag(props.headingLevel));
const listVars = computed(() => {
  const rest = Math.max(1, props.features.length - 1);
  return { "--pz-rest": rest, "--pz-rest-half": Math.ceil(rest / WIDE_COLUMNS) };
});
</script>

<template>
  <section class="pz-section pz-features" :aria-labelledby="titleId">
    <component :is="tag" :id="titleId" class="pz-section__title">{{ heading }}</component>
    <p v-if="lede || $slots.lede" class="pz-section__lede">
      <slot name="lede">{{ lede }}</slot>
    </p>
    <ul class="pz-features__list" :style="listVars">
      <li
        v-for="(feature, index) in features"
        :key="feature.id ?? feature.title"
        class="pz-features__item"
        :data-lead="index === 0 ? '' : undefined"
      >
        <span v-if="feature.id && $slots[feature.id]" class="pz-features__icon">
          <slot :name="feature.id" :item="feature" />
        </span>
        <div class="pz-features__text">
          <component :is="itemTag" class="pz-features__name">{{ feature.title }}</component>
          <p class="pz-features__body">{{ feature.body }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>
