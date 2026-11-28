<script setup lang="ts">
import { computed } from "vue";

/** Grid of unequal cells. Cells stack when the grid itself gets narrow, wherever it is placed. */
const props = withDefaults(defineProps<{ columns?: number; gap?: number }>(), { columns: 6, gap: 20 });

const gridStyle = computed(() => ({ "--pz-cols": props.columns, "--pz-gap": `${props.gap}px` }));
</script>

<template>
  <div class="pz-bento">
    <div class="pz-bento__grid" :style="gridStyle"><slot /></div>
  </div>
</template>
