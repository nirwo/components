<script setup lang="ts">
import { headingTag } from "./lib/heading";

/**
 * Fills a view that has no content yet and points at the one thing to do about it.
 * Slots: default (one sentence that says what to do next), `illustration` (decorative picture or
 * icon, hidden from assistive tech) and `action` (the single main action, usually a Button).
 */
withDefaults(
  defineProps<{
    title: string;
    /** Heading level for the title, to fit the page outline. */
    headingLevel?: 2 | 3 | 4;
  }>(),
  { headingLevel: 3 },
);
</script>

<template>
  <div class="pz-empty">
    <div v-if="$slots.illustration" class="pz-empty__art" aria-hidden="true"><slot name="illustration" /></div>
    <component :is="headingTag(headingLevel)" class="pz-empty__title" dir="auto">{{ title }}</component>
    <p v-if="$slots.default" class="pz-empty__copy"><slot /></p>
    <div v-if="$slots.action" class="pz-empty__action"><slot name="action" /></div>
  </div>
</template>
