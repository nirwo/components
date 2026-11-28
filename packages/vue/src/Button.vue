<script setup lang="ts">
import { computed } from "vue";

import { safeHref } from "./lib/url";

/**
 * A button. Pass `href` to render a link with the same look, for navigation.
 * Native attributes and listeners (`type`, `disabled`, `@click`, ...) fall through to the element.
 */
const props = withDefaults(
  defineProps<{
    variant?: "primary" | "spark" | "quiet" | "glass" | "danger";
    size?: "md" | "sm";
    /** Renders a link styled as a button. Must be http, https, mailto, tel or relative. */
    href?: string;
  }>(),
  { variant: "primary", size: "md" },
);

const link = computed(() => safeHref(props.href));
</script>

<template>
  <a v-if="href !== undefined" class="pz-btn" :href="link" :data-variant="variant" :data-size="size"><slot /></a>
  <button v-else type="button" class="pz-btn" :data-variant="variant" :data-size="size"><slot /></button>
</template>
