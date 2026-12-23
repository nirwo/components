<script setup lang="ts">
import { irisFrom } from "./lib/iris-from";
import type { Scheme } from "./types/motion-light";

/**
 * Switches a scope between light and dark. Bind `v-model:scheme` to the scope's `scheme`; the new
 * look opens as a circle out of the button. Remembering the choice is up to the page.
 */
const props = withDefaults(
  defineProps<{
    /** The scheme in use, as bound by `v-model:scheme`. */
    scheme: Scheme;
    /** Names the button. It reads as pressed while the scheme is dark. */
    label?: string;
  }>(),
  { label: "Dark mode" },
);

const emit = defineEmits<{
  /** The other scheme was asked for. */
  "update:scheme": [scheme: Scheme];
}>();

function toggle(event: MouseEvent) {
  irisFrom(event.currentTarget as Element, () => emit("update:scheme", props.scheme === "dark" ? "light" : "dark"));
}
</script>

<template>
  <button type="button" class="pz-scheme" :aria-label="label" :aria-pressed="scheme === 'dark'" @click="toggle">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <g class="pz-scheme__sun">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6" />
      </g>
      <path class="pz-scheme__moon" d="M15.5 14.5A6.2 6.2 0 0 1 9.2 5.2 6.4 6.4 0 1 0 15.5 14.5Z" />
    </svg>
  </button>
</template>
