<script setup lang="ts">
import { ref, useId } from "vue";

import Button from "./Button.vue";
import { safeHref } from "./lib/url";
import type { SiteNavLink } from "./types/navigation";

/**
 * Website header: brand, links and actions in a row, folding into a menu button when it runs out of room.
 * The `brand` slot holds the logo or site name, usually a link to the home page.
 * The `actions` slot holds buttons at the end of the bar, e.g. sign in.
 */
withDefaults(
  defineProps<{
    links: ReadonlyArray<SiteNavLink>;
    /** Accessible name for the link landmark. */
    label?: string;
    /** Text on the button that opens the links when the header is narrow. */
    menuLabel?: string;
  }>(),
  { label: "Main", menuLabel: "Menu" },
);

const baseId = useId();
const toggleId = `${baseId}-toggle`;
const panelId = `${baseId}-panel`;
const isOpen = ref(false);

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape" || !isOpen.value) return;
  isOpen.value = false;
  document.getElementById(toggleId)?.focus();
}
</script>

<template>
  <header class="pz-sitenav" @keydown="onKeyDown">
    <div class="pz-sitenav__bar">
      <div class="pz-sitenav__brand"><slot name="brand" /></div>
      <Button
        :id="toggleId"
        variant="quiet"
        class="pz-sitenav__toggle"
        :aria-expanded="isOpen"
        :aria-controls="panelId"
        @click="isOpen = !isOpen"
      >
        <span class="pz-sitenav__bars" aria-hidden="true" />{{ menuLabel }}
      </Button>
      <div :id="panelId" class="pz-sitenav__panel" :data-open="isOpen ? '' : undefined">
        <nav :aria-label="label">
          <ul class="pz-sitenav__links">
            <li v-for="link in links" :key="`${link.label}-${link.href}`">
              <a
                class="pz-sitenav__link"
                :href="safeHref(link.href)"
                :aria-current="link.isCurrent ? 'page' : undefined"
                @click="isOpen = false"
              >
                {{ link.label }}
              </a>
            </li>
          </ul>
        </nav>
        <div v-if="$slots.actions" class="pz-sitenav__actions"><slot name="actions" /></div>
      </div>
    </div>
  </header>
</template>
