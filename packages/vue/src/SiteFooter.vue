<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import { safeHref } from "./lib/url";
import type { FooterColumn } from "./types/sections";

/**
 * Page footer: brand, grouped links, and a bottom row for legal text.
 * Slots: `#brand`, `#description`, `#legal` in place of the text props, and `#meta` for extra content
 * at the end of the bottom row, e.g. a theme or language choice.
 */
const props = withDefaults(
  defineProps<{
    /** Product name. The `#brand` slot wins, e.g. for a logo. */
    brand?: string;
    /** One line under the brand saying what the product is. The `#description` slot wins (inline content only). */
    description?: string;
    /** Two to four groups of links. Each becomes a navigation landmark named by its heading. */
    columns: ReadonlyArray<FooterColumn>;
    /** Copyright and other legal text. The `#legal` slot wins (inline content only). */
    legal?: string;
    headingLevel?: HeadingLevel;
  }>(),
  { headingLevel: 2 },
);

const baseId = useId();
const tag = computed(() => headingTag(props.headingLevel));
</script>

<template>
  <footer class="pz-section pz-footer">
    <div class="pz-footer__top">
      <div class="pz-footer__brand">
        <slot name="brand">{{ brand }}</slot>
        <p v-if="description || $slots.description" class="pz-footer__about">
          <slot name="description">{{ description }}</slot>
        </p>
      </div>
      <div class="pz-footer__columns" :style="{ '--pz-n': columns.length }">
        <nav v-for="(column, index) in columns" :key="column.heading" :aria-labelledby="`${baseId}-${index}`">
          <component :is="tag" :id="`${baseId}-${index}`" class="pz-footer__heading">{{ column.heading }}</component>
          <ul class="pz-footer__links">
            <li v-for="link in column.links" :key="`${link.label}-${link.href}`">
              <a class="pz-footer__link" :href="safeHref(link.href)" :aria-current="link.isCurrent ? 'page' : undefined">
                {{ link.label }}
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </div>
    <div v-if="legal || $slots.legal || $slots.meta" class="pz-footer__bottom">
      <p v-if="legal || $slots.legal" class="pz-footer__legal">
        <slot name="legal">{{ legal }}</slot>
      </p>
      <slot name="meta" />
    </div>
  </footer>
</template>
