<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

import Button from "./Button.vue";
import OverlayPartsIcon from "./OverlayPartsIcon.vue";
import type { OverlayGlyph } from "./lib/overlays-glyphs";
import type { OverlayButtonSize, OverlayButtonVariant } from "./types/overlays";

type CopyState = "idle" | "copied" | "failed";

const RESET_MS = 2000;
const STATE_GLYPHS: Record<CopyState, OverlayGlyph> = { idle: "copy", copied: "check", failed: "warning" };

/** Copies a string to the clipboard and confirms it in the label and to screen readers. */
const props = withDefaults(
  defineProps<{
    /** The text that goes to the clipboard. */
    value: string;
    label?: string;
    copiedLabel?: string;
    /** Shown when the browser refuses clipboard access. */
    failedLabel?: string;
    variant?: OverlayButtonVariant;
    size?: OverlayButtonSize;
  }>(),
  { label: "Copy", copiedLabel: "Copied", failedLabel: "Could not copy", variant: "quiet", size: "md" },
);

const state = ref<CopyState>("idle");
const labels = computed<Record<CopyState, string>>(() => ({
  idle: props.label,
  copied: props.copiedLabel,
  failed: props.failedLabel,
}));
let resetTimer: number | undefined;

function settle(next: CopyState) {
  state.value = next;
  window.clearTimeout(resetTimer);
  resetTimer = window.setTimeout(() => (state.value = "idle"), RESET_MS);
}

function copy() {
  // Clipboard access is missing on insecure origins and can be denied; both end in the visible failed label.
  if (!navigator.clipboard) {
    settle("failed");
    return;
  }
  navigator.clipboard.writeText(props.value).then(
    () => settle("copied"),
    () => settle("failed"),
  );
}

onBeforeUnmount(() => window.clearTimeout(resetTimer));
</script>

<template>
  <span class="pz-copy" :data-state="state">
    <Button :variant="variant" :size="size" @click="copy"><OverlayPartsIcon :glyph="STATE_GLYPHS[state]" class="pz-copy__icon" />{{ labels[state] }}</Button>
    <span class="pz-sr" role="status">{{ state === "idle" ? "" : labels[state] }}</span>
  </span>
</template>
