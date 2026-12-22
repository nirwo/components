<script setup lang="ts">
import { computed, ref } from "vue";

export interface TreeNode {
  id: string;
  label: string;
  meta?: string;
  children?: ReadonlyArray<TreeNode>;
}

/** Expandable hierarchical tree with full WAI-ARIA keyboard navigation. */
const props = withDefaults(
  defineProps<{
    nodes: ReadonlyArray<TreeNode>;
    modelValue?: string;
    defaultSelectedId?: string;
    defaultExpandedIds?: ReadonlyArray<string>;
    label?: string;
  }>(),
  { modelValue: undefined, defaultExpandedIds: () => [], label: "Tree" },
);

const emit = defineEmits<{
  "update:modelValue": [id: string];
  select: [node: TreeNode];
}>();

const expanded = ref<Set<string>>(new Set(props.defaultExpandedIds));
const innerSelected = ref(props.defaultSelectedId ?? props.nodes[0]?.id ?? "");
const currentSelected = computed(() => props.modelValue ?? innerSelected.value);
const itemRefs = ref<Record<string, HTMLButtonElement | null>>({});

interface FlatEntry {
  node: TreeNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  isExpanded: boolean;
}

function flatten(nodes: ReadonlyArray<TreeNode>, depth = 1, parentId: string | null = null): FlatEntry[] {
  const out: FlatEntry[] = [];
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = hasChildren && expanded.value.has(node.id);
    out.push({ node, depth, parentId, hasChildren, isExpanded });
    if (isExpanded && node.children) out.push(...flatten(node.children, depth + 1, node.id));
  }
  return out;
}

const visible = computed(() => flatten(props.nodes));
const focusableId = computed(() =>
  visible.value.some((entry) => entry.node.id === currentSelected.value)
    ? currentSelected.value
    : (visible.value[0]?.node.id ?? ""),
);

function toggleExpand(id: string) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
}

function selectNode(node: TreeNode) {
  innerSelected.value = node.id;
  emit("update:modelValue", node.id);
  emit("select", node);
}

function focusById(id: string) {
  requestAnimationFrame(() => itemRefs.value[id]?.focus());
}

function onKeyDown(event: KeyboardEvent, entry: FlatEntry, index: number) {
  const list = visible.value;
  const isRtl = getComputedStyle(event.currentTarget as HTMLElement).direction === "rtl";
  const openKey = isRtl ? "ArrowLeft" : "ArrowRight";
  const closeKey = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === "ArrowDown" && list[index + 1]) {
    event.preventDefault();
    focusById(list[index + 1]!.node.id);
  } else if (event.key === "ArrowUp" && list[index - 1]) {
    event.preventDefault();
    focusById(list[index - 1]!.node.id);
  } else if (event.key === "Home" && list[0]) {
    event.preventDefault();
    focusById(list[0].node.id);
  } else if (event.key === "End" && list[list.length - 1]) {
    event.preventDefault();
    focusById(list[list.length - 1]!.node.id);
  } else if (event.key === openKey && entry.hasChildren) {
    event.preventDefault();
    if (!entry.isExpanded) toggleExpand(entry.node.id);
    else if (entry.node.children?.[0]) focusById(entry.node.children[0].id);
  } else if (event.key === closeKey) {
    event.preventDefault();
    if (entry.hasChildren && entry.isExpanded) toggleExpand(entry.node.id);
    else if (entry.parentId) focusById(entry.parentId);
  }
}
</script>

<template>
  <div class="pz-tree" role="tree" :aria-label="label">
    <button
      v-for="(entry, index) in visible"
      :key="entry.node.id"
      :ref="(el) => { itemRefs[entry.node.id] = el as HTMLButtonElement | null; }"
      type="button"
      role="treeitem"
      :aria-level="entry.depth"
      :aria-selected="entry.node.id === currentSelected"
      :aria-expanded="entry.hasChildren ? entry.isExpanded : undefined"
      :tabindex="entry.node.id === focusableId ? 0 : -1"
      class="pz-tree__item"
      :style="{ paddingInlineStart: `${(entry.depth - 1) * 20 + 10}px` }"
      @click="
        selectNode(entry.node);
        if (entry.hasChildren) toggleExpand(entry.node.id);
      "
      @keydown="onKeyDown($event, entry, index)"
    >
      <span class="pz-tree__caret" :data-open="entry.isExpanded ? '' : undefined" aria-hidden="true">
        <svg v-if="entry.hasChildren" viewBox="0 0 12 12" width="12" height="12">
          <path d="M4 2.5L8 6l-4 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span class="pz-tree__label">{{ entry.node.label }}</span>
      <span v-if="entry.node.meta" class="pz-tree__meta">{{ entry.node.meta }}</span>
    </button>
  </div>
</template>
