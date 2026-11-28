<script setup lang="ts">
import { ref } from "vue";

import OverlayPartsClose from "./OverlayPartsClose.vue";

/**
 * Full-width strip for one announcement that concerns the whole page.
 * Slots: default (the announcement, kept to one or two short sentences) and `action` (one link
 * or button that follows up on it).
 */
withDefaults(
  defineProps<{
    /** Accessible name of the strip as a page region. */
    label?: string;
    /** Set to false for announcements people must not hide. */
    isDismissible?: boolean;
    /** Accessible name of the close button. */
    dismissLabel?: string;
  }>(),
  { label: "Announcement", isDismissible: true, dismissLabel: "Dismiss announcement" },
);

const emit = defineEmits<{
  /** Fired after the banner hides itself, e.g. to remember the choice. */
  dismiss: [];
}>();

const isDismissed = ref(false);

function dismiss() {
  isDismissed.value = true;
  emit("dismiss");
}
</script>

<template>
  <section v-if="!isDismissed" class="pz-banner" :aria-label="label">
    <div class="pz-banner__message" dir="auto"><slot /></div>
    <div v-if="$slots.action" class="pz-banner__action"><slot name="action" /></div>
    <OverlayPartsClose v-if="isDismissible" class="pz-banner__close" :label="dismissLabel" @click="dismiss" />
  </section>
</template>
