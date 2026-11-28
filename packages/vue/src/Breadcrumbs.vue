<script setup lang="ts">
import { computed } from "vue";

import { safeHref } from "./lib/url";
import type { BreadcrumbItem } from "./types/navigation";

/** Shows where the current page sits in the hierarchy, with links back up. */
const props = withDefaults(
  defineProps<{
    /** Trail from the top level down. The last item is the current page. */
    items: ReadonlyArray<BreadcrumbItem>;
    /** Accessible name for the landmark. */
    label?: string;
  }>(),
  { label: "Breadcrumb" },
);

const lastIndex = computed(() => props.items.length - 1);
</script>

<template>
  <nav :aria-label="label" class="pz-crumbs">
    <ol class="pz-crumbs__list">
      <li v-for="(item, index) in items" :key="`${index}-${item.label}`" class="pz-crumbs__item">
        <a v-if="index < lastIndex && item.href" class="pz-crumbs__link" :href="safeHref(item.href)" dir="auto">
          {{ item.label }}
        </a>
        <span v-else class="pz-crumbs__text" :aria-current="index === lastIndex ? 'page' : undefined" dir="auto">
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
