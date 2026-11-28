<script setup lang="ts">
/** Says that something is in progress when the amount of work is unknown. */
withDefaults(defineProps<{ label?: string; isLabelVisible?: boolean }>(), { label: "Loading", isLabelVisible: true });
</script>

<template>
  <span role="status" class="pz-spinner">
    <span class="pz-spinner__ring" aria-hidden="true" />
    <span v-if="isLabelVisible">{{ label }}</span>
    <span v-else class="pz-sr">{{ label }}</span>
  </span>
</template>
