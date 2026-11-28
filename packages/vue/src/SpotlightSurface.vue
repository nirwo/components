<script setup lang="ts">
import Surface from "./Surface.vue";

/** A surface lit by a soft light that follows the pointer. Decorative only. */
withDefaults(defineProps<{ tone?: "raised" | "sunken" }>(), { tone: "raised" });

function track(event: PointerEvent) {
  const surface = event.currentTarget as HTMLElement;
  const box = surface.getBoundingClientRect();
  surface.style.setProperty("--pz-mx", `${event.clientX - box.left}px`);
  surface.style.setProperty("--pz-my", `${event.clientY - box.top}px`);
}
</script>

<template>
  <Surface class="pz-spotlight" :tone="tone" @pointermove="track"><slot /></Surface>
</template>
