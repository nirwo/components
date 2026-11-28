<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useIsOnScreen } from "./composables/useIsOnScreen";
import { headingTag } from "./lib/heading";
import { layoutMap, mapStory } from "./lib/monitoring-map";
import { worstStatus } from "./lib/monitoring-status";
import StatusGlyph from "./StatusGlyph.vue";

import type { MonitorHeadingLevel, ServiceLink, ServiceNode } from "./types/monitoring";

const ROW_HEIGHT = 76;
const CENTRE = { x: 50, y: 50 };

/**
 * Services as nodes, calls as lines with traffic flowing along them. A failing service turns its
 * lines red and the summary names who it takes down with it. Point at or focus a node to trace
 * its connections.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    nodes: ReadonlyArray<ServiceNode>;
    links: ReadonlyArray<ServiceLink>;
    /** Stops the traffic flowing along the lines. It also stops on its own while off screen. */
    isPaused?: boolean;
    headingLevel?: MonitorHeadingLevel;
  }>(),
  { isPaused: false, headingLevel: 3 },
);

const titleId = useId();
const root = ref<HTMLElement | null>(null);
const isOnScreen = useIsOnScreen(root);
const activeId = ref<string | null>(null);
const heading = computed(() => headingTag(props.headingLevel));

const layout = computed(() => layoutMap(props.nodes));
const byId = computed(() => new Map(layout.value.nodes.map((node) => [node.id, node])));
const name = (id: string) => byId.value.get(id)?.label ?? id;
const story = computed(() => mapStory(layout.value.nodes, props.links, name));
const overall = computed(() => worstStatus(layout.value.nodes.map((node) => node.status)));
const canvasStyle = computed(() => ({
  "--pz-map-height": `${layout.value.rowCount * ROW_HEIGHT}px`,
  "--pz-map-columns": layout.value.columnCount,
}));

const isLinked = (link: ServiceLink) => activeId.value !== null && (link.from === activeId.value || link.to === activeId.value);

const wires = computed(() =>
  props.links.flatMap((link, index) => {
    const start = layout.value.position.get(link.from);
    const end = layout.value.position.get(link.to);
    if (!start || !end) return [];
    const bend = (start.x + end.x) / 2;
    return [
      {
        key: `${link.from}-${link.to}`,
        status: byId.value.get(link.to)?.status ?? "unknown",
        isActive: isLinked(link),
        d: `M${start.x} ${start.y} C${bend} ${start.y}, ${bend} ${end.y}, ${end.x} ${end.y}`,
        style: { "--pz-index": index },
      },
    ];
  }),
);

const placed = computed(() =>
  layout.value.nodes.map((node, index) => {
    const at = layout.value.position.get(node.id) ?? CENTRE;
    const touches = (link: ServiceLink) => link.from === node.id || link.to === node.id;
    return {
      node,
      dependsOn: props.links.filter((link) => link.from === node.id).map((link) => name(link.to)),
      isNear: activeId.value === node.id || props.links.some((link) => isLinked(link) && touches(link)),
      style: { insetInlineStart: `${at.x}%`, insetBlockStart: `${at.y}%`, "--pz-index": index },
    };
  }),
);

const activate = (id: string) => (activeId.value = id);
const release = () => (activeId.value = null);
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-labelledby="titleId"
    class="pz-surface pz-widget pz-map"
    :data-paused="isPaused || !isOnScreen ? '' : undefined"
    :data-focus="activeId ? '' : undefined"
  >
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
      <StatusGlyph :status="overall" is-label-shown />
    </div>
    <p class="pz-map__story">{{ story }}</p>
    <div class="pz-map__canvas" :style="canvasStyle">
      <svg class="pz-map__links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <g
          v-for="wire in wires"
          :key="wire.key"
          class="pz-map__link"
          :data-status="wire.status"
          :data-active="wire.isActive ? '' : undefined"
          :style="wire.style"
        >
          <path :d="wire.d" class="pz-map__wire" />
          <path :d="wire.d" class="pz-map__flow" />
        </g>
      </svg>
      <ul class="pz-map__nodes">
        <li
          v-for="item in placed"
          :key="item.node.id"
          class="pz-map__node"
          :data-status="item.node.status"
          :data-near="item.isNear ? '' : undefined"
          tabindex="0"
          :style="item.style"
          @pointerenter="activate(item.node.id)"
          @pointerleave="release"
          @focus="activate(item.node.id)"
          @blur="release"
        >
          <StatusGlyph :status="item.node.status" />
          <span class="pz-map__label">{{ item.node.label }}</span>
          <span v-if="item.node.metric" class="pz-map__metric">{{ item.node.metric }}</span>
          <span v-if="item.dependsOn.length" class="pz-sr">, calls {{ item.dependsOn.join(", ") }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
