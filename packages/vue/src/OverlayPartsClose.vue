<script setup lang="ts">
import OverlayPartsIcon from "./OverlayPartsIcon.vue";

/** Private to the overlays group: a 44px icon button that closes or dismisses its parent. */
defineProps<{
  /** Accessible name, e.g. "Close settings". */
  label: string;
}>();
</script>

<template>
  <button type="button" class="pz-close" :aria-label="label"><OverlayPartsIcon glyph="close" /></button>
</template>
