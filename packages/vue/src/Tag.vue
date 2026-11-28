<script setup lang="ts">
/** Small chip for something the user has applied and can take away again, such as a topic or a filter. */
withDefaults(
  defineProps<{
    label: string;
    /** Shows a small dot before the label. */
    hasDot?: boolean;
    /** Gives the tag a remove button, which emits `remove`. */
    isRemovable?: boolean;
    /** Verb used to name the remove button, followed by the label. */
    removeLabel?: string;
  }>(),
  { hasDot: false, isRemovable: false, removeLabel: "Remove" },
);

const emit = defineEmits<{ remove: [] }>();
</script>

<template>
  <span class="pz-tag" :data-removable="isRemovable ? '' : undefined">
    <span v-if="hasDot" class="pz-tag__dot" aria-hidden="true" />
    <span class="pz-tag__label" dir="auto">{{ label }}</span>
    <button
      v-if="isRemovable"
      type="button"
      class="pz-tag__remove"
      :aria-label="`${removeLabel} ${label}`"
      @click="emit('remove')"
    >
      <svg class="pz-tag__cross" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
      </svg>
    </button>
  </span>
</template>
