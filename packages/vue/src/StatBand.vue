<script setup lang="ts">
import type { Stat } from "./types/sections";

/** A few key numbers in a ruled row. Each number is read with its label. */
defineProps<{
  /** Three or four numbers, already formatted. */
  stats: ReadonlyArray<Stat>;
}>();
</script>

<template>
  <div class="pz-section pz-stats">
    <dl class="pz-stats__list" :style="{ '--pz-n': stats.length }">
      <div v-for="stat in stats" :key="stat.label" class="pz-stats__item">
        <dt class="pz-stats__label">{{ stat.label }}</dt>
        <dd class="pz-stats__value">{{ stat.value }}</dd>
      </div>
    </dl>
  </div>
</template>
