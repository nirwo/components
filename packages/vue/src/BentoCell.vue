<script setup lang="ts">
/** One cell of a `Bento` grid. `span` is how many of the grid's columns it covers. */
withDefaults(defineProps<{ span?: number }>(), { span: 2 });
</script>

<template>
  <div class="pz-bento__cell" :style="{ '--pz-span': span }"><slot /></div>
</template>
