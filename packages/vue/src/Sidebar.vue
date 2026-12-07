<script setup lang="ts">
import { computed, ref } from "vue";

import { safeHref } from "./lib/url";

export interface SidebarItem {
  id: string;
  label: string;
  href?: string;
  badge?: string | number;
  isCurrent?: boolean;
}

export interface SidebarSection {
  label?: string;
  items: ReadonlyArray<SidebarItem>;
}

/**
 * Collapsible app sidebar with grouped navigation, badges, and header/footer slots.
 */
const props = withDefaults(
  defineProps<{
    sections: ReadonlyArray<SidebarSection>;
    collapsed?: boolean;
    defaultCollapsed?: boolean;
    isCollapsible?: boolean;
    label?: string;
  }>(),
  { collapsed: undefined, defaultCollapsed: false, isCollapsible: true, label: "Workspace navigation" },
);

const emit = defineEmits<{
  "update:collapsed": [collapsed: boolean];
  select: [item: SidebarItem];
}>();

const innerCollapsed = ref(props.defaultCollapsed);
const isCollapsed = computed(() => props.collapsed ?? innerCollapsed.value);

function toggle() {
  const next = !isCollapsed.value;
  innerCollapsed.value = next;
  emit("update:collapsed", next);
}
</script>

<template>
  <aside class="pz-sidebar" :data-collapsed="isCollapsed ? '' : undefined">
    <div v-if="$slots.header || isCollapsible" class="pz-sidebar__head">
      <div v-if="$slots.header" class="pz-sidebar__brand"><slot name="header" /></div>
      <button
        v-if="isCollapsible"
        type="button"
        class="pz-sidebar__toggle"
        :aria-expanded="!isCollapsed"
        :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="toggle"
      >
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path
            :d="isCollapsed ? 'M8 5l5 5-5 5' : 'M12 5l-5 5 5 5'"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <nav class="pz-sidebar__nav" :aria-label="label">
      <div v-for="(section, idx) in sections" :key="section.label ?? `section-${idx}`" class="pz-sidebar__section">
        <p v-if="section.label" class="pz-sidebar__label">{{ section.label }}</p>
        <ul class="pz-sidebar__list">
          <li v-for="item in section.items" :key="item.id">
            <a
              v-if="item.href"
              :href="safeHref(item.href)"
              class="pz-sidebar__item"
              :aria-current="item.isCurrent ? 'page' : undefined"
              :title="isCollapsed ? item.label : undefined"
              @click="emit('select', item)"
            >
              <span class="pz-sidebar__dot" aria-hidden="true" />
              <span class="pz-sidebar__text">{{ item.label }}</span>
              <span v-if="item.badge !== undefined" class="pz-sidebar__badge">{{ item.badge }}</span>
            </a>
            <button
              v-else
              type="button"
              class="pz-sidebar__item"
              :aria-current="item.isCurrent ? 'page' : undefined"
              :title="isCollapsed ? item.label : undefined"
              @click="emit('select', item)"
            >
              <span class="pz-sidebar__dot" aria-hidden="true" />
              <span class="pz-sidebar__text">{{ item.label }}</span>
              <span v-if="item.badge !== undefined" class="pz-sidebar__badge">{{ item.badge }}</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>

    <div v-if="$slots.footer" class="pz-sidebar__foot"><slot name="footer" /></div>
  </aside>
</template>
