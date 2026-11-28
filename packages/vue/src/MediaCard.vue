<script setup lang="ts">
import { computed } from "vue";

import { headingTag } from "./lib/heading";
import { safeHref } from "./lib/url";

/**
 * Card for a piece of content. The whole card opens it, and one extra action can sit on top.
 * Slots: `media` (artwork or a preview, treated as decoration: the title names the card), `meta`
 * (replaces the `meta` text) and `action` (a separate control, such as a save button; it sits above
 * the card link, never inside it).
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** Where the card goes. The title is the link and its hit area covers the whole card. */
    href: string;
    description?: string;
    /** One short line such as a date or a duration. */
    meta?: string;
    headingLevel?: 2 | 3 | 4;
  }>(),
  { headingLevel: 3 },
);

const link = computed(() => safeHref(props.href));
const heading = computed(() => headingTag(props.headingLevel));
</script>

<template>
  <article class="pz-media">
    <div v-if="$slots.media" class="pz-media__slot"><slot name="media" /></div>
    <div class="pz-media__body">
      <component :is="heading" class="pz-media__title">
        <a class="pz-media__link" :href="link" dir="auto">{{ title }}</a>
      </component>
      <p v-if="description" class="pz-media__description" dir="auto">{{ description }}</p>
      <div v-if="meta || $slots.meta || $slots.action" class="pz-media__foot">
        <p v-if="meta || $slots.meta" class="pz-media__meta">
          <slot name="meta">{{ meta }}</slot>
        </p>
        <div v-if="$slots.action" class="pz-media__action"><slot name="action" /></div>
      </div>
    </div>
  </article>
</template>
