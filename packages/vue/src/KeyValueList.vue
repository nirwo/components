<script setup lang="ts">
import type { KeyValueItem } from "./types/display";

/**
 * The details of one record as label and value pairs. Side by side when there is room, stacked when not.
 * The `value` slot, when given, draws every value that is not missing; it receives `{ item, index }`.
 */
withDefaults(
  defineProps<{
    /** Names the list for screen readers, e.g. "Episode details". */
    label?: string;
    items: ReadonlyArray<KeyValueItem>;
    /** Shown in place of a value that is null, undefined or an empty string. */
    emptyValue?: string;
  }>(),
  { emptyValue: "Not set" },
);

function isMissing(value: KeyValueItem["value"]): boolean {
  return value === null || value === undefined || value === "";
}
</script>

<template>
  <div class="pz-kv">
    <dl class="pz-kv__list" :aria-label="label">
      <div v-for="(item, index) in items" :key="`${item.label}-${index}`" class="pz-kv__row">
        <dt class="pz-kv__label">{{ item.label }}</dt>
        <dd v-if="isMissing(item.value)" class="pz-kv__value" data-missing="">{{ emptyValue }}</dd>
        <dd v-else class="pz-kv__value">
          <slot name="value" :item="item" :index="index">{{ item.value }}</slot>
        </dd>
      </div>
    </dl>
  </div>
</template>
