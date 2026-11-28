<script setup lang="ts">
/**
 * Key cap for a keyboard shortcut. Put a single key, e.g. "Esc", in the default slot.
 * Pass `keys` for a combination; it reads as "Ctrl plus K".
 */
withDefaults(
  defineProps<{
    /** Keys pressed together, in order, e.g. ["Ctrl", "K"]. Takes precedence over the default slot. */
    keys?: ReadonlyArray<string>;
    /** What a screen reader says between keys of a combination. */
    joinLabel?: string;
  }>(),
  { joinLabel: "plus" },
);
</script>

<template>
  <kbd v-if="!keys || keys.length === 0" class="pz-kbd"><slot /></kbd>
  <kbd v-else class="pz-kbd-combo">
    <template v-for="(key, index) in keys" :key="`${index}-${key}`">
      <span v-if="index > 0" class="pz-kbd-combo__join" aria-hidden="true">+</span>
      <span v-if="index > 0" class="pz-sr">{{ ` ${joinLabel} ` }}</span>
      <kbd class="pz-kbd">{{ key }}</kbd>
    </template>
  </kbd>
</template>
