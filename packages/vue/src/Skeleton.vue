<script setup lang="ts">
import { computed } from "vue";

/** Placeholder in the shape of content that is loading. Put aria-busy="true" on the parent while it shows. */
const props = withDefaults(
  defineProps<{
    /** Text draws lines of copy, block a card or image, circle an avatar. */
    variant?: "text" | "block" | "circle";
    /** Number of lines for the text variant. The last one is shorter. */
    lines?: number;
    /** Any CSS length. Numbers are pixels. */
    width?: number | string;
    /** Any CSS length. Numbers are pixels. */
    height?: number | string;
  }>(),
  { variant: "text", lines: 1 },
);

const toLength = (value: number | string | undefined) => (typeof value === "number" ? `${value}px` : value);

/** Only the lengths that were set, or undefined so the element gets no empty style attribute. */
const sizeVars = computed(() => {
  const lengths = { "--pz-skel-w": toLength(props.width), "--pz-skel-h": toLength(props.height) };
  const entries = Object.entries(lengths).filter(([, value]) => value !== undefined);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
});
const lineCount = computed(() => (props.variant === "text" ? Math.max(1, Math.floor(props.lines)) : 1));
</script>

<template>
  <span class="pz-skel" :data-variant="variant" :style="sizeVars" aria-hidden="true">
    <span v-for="line in lineCount" :key="line" class="pz-skel__bone" />
  </span>
</template>
