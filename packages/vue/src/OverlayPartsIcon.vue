<script setup lang="ts">
import { GLYPH_PATHS } from "./lib/overlays-glyphs";
import type { OverlayGlyph } from "./lib/overlays-glyphs";

/** Private to the overlays group: a decorative line glyph that takes the current text colour. */
defineProps<{ glyph: OverlayGlyph }>();
</script>

<template>
  <svg class="pz-oicon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path :d="GLYPH_PATHS[glyph]" /></svg>
</template>
