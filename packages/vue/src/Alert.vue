<script setup lang="ts">
import OverlayPartsIcon from "./OverlayPartsIcon.vue";
import type { OverlayGlyph } from "./lib/overlays-glyphs";
import type { AlertTone } from "./types/overlays";

/**
 * Inline message that stays in the page flow next to the thing it is about.
 * Slots: default (the body: what happened and what to do next), `icon` (replaces the default icon
 * for the tone; treated as decoration), `actions` (buttons or links that act on the message).
 */
withDefaults(
  defineProps<{
    /** Danger is announced at once (role="alert"); the others wait their turn (role="status"). */
    tone?: AlertTone;
    title: string;
  }>(),
  { tone: "neutral" },
);

const TONE_GLYPHS: Record<AlertTone, OverlayGlyph> = { neutral: "info", primary: "check", danger: "warning" };
</script>

<template>
  <div class="pz-alert" :data-tone="tone" :role="tone === 'danger' ? 'alert' : 'status'">
    <span class="pz-alert__icon" aria-hidden="true">
      <slot name="icon"><OverlayPartsIcon :glyph="TONE_GLYPHS[tone]" /></slot>
    </span>
    <div class="pz-alert__text">
      <p class="pz-alert__title" dir="auto">{{ title }}</p>
      <div v-if="$slots.default" class="pz-alert__body"><slot /></div>
      <div v-if="$slots.actions" class="pz-alert__actions"><slot name="actions" /></div>
    </div>
  </div>
</template>
