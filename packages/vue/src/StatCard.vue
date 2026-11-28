<script setup lang="ts">
import type { StatChange, StatChangeDirection } from "./types/display";

/**
 * One headline number with how it moved against the previous period.
 * The default slot is room for a small chart, such as a Sparkline. The `value` slot replaces the `value` text.
 */
withDefaults(
  defineProps<{
    label: string;
    value?: string | number;
    change?: StatChange;
    /** Words read before the amount for each direction. */
    directionLabels?: Record<StatChangeDirection, string>;
  }>(),
  { directionLabels: () => ({ up: "Up", down: "Down", flat: "No change" }) },
);

const ARROW_PATHS: Record<StatChangeDirection, string> = {
  up: "M8 2.5 14 11H2Z",
  down: "M8 13.5 2 5h12Z",
  flat: "M2 6.5h12v3H2Z",
};
</script>

<template>
  <div class="pz-surface pz-stat" data-tone="raised">
    <p class="pz-stat__label">{{ label }}</p>
    <p class="pz-stat__value">
      <slot name="value">{{ value }}</slot>
    </p>
    <p v-if="change" class="pz-stat__change">
      <span class="pz-stat__direction">
        <svg class="pz-stat__arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path :d="ARROW_PATHS[change.direction]" />
        </svg>{{ directionLabels[change.direction] }}{{ change.direction === "flat" ? "" : ` ${change.amount}` }}
      </span>
      <span v-if="change.comparison">{{ change.comparison }}</span>
    </p>
    <div v-if="$slots.default" class="pz-stat__chart"><slot /></div>
  </div>
</template>
