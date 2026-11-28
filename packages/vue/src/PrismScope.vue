<script setup lang="ts">
import { computed } from "vue";

/** The scope every Prism component must sit inside: it defines the tokens for one hue. */
const props = defineProps<{
  /** OKLCH hue angle, 0 to 360. Left out, the scope keeps the hue of the scope around it, or the kit's default. */
  hue?: number;
  /** Forces light or dark. Unset follows the page's color-scheme. */
  scheme?: "light" | "dark";
}>();

const scopeStyle = computed(() => ({
  "--pz-hue": props.hue === undefined ? undefined : String(props.hue),
}));
</script>

<template>
  <div class="pz" :style="scopeStyle" :data-scheme="props.scheme"><slot /></div>
</template>
