<script setup lang="ts">
/** A short status label. */
withDefaults(defineProps<{ tone?: "neutral" | "primary" | "spark" | "danger" }>(), { tone: "neutral" });
</script>

<template>
  <span class="pz-badge" :data-tone="tone"><slot /></span>
</template>
