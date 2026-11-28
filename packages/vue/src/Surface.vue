<script setup lang="ts">
/** A panel. Native attributes and listeners fall through to the element. */
withDefaults(defineProps<{ tone?: "raised" | "sunken" }>(), { tone: "raised" });
</script>

<template>
  <div class="pz-surface" :data-tone="tone"><slot /></div>
</template>
