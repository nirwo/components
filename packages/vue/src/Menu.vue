<script setup lang="ts">
import { ref, useId } from "vue";

import Button from "./Button.vue";
import type { MenuItem } from "./types/navigation";

const ITEM_SELECTOR = '[role="menuitem"]';

/** A button that opens a short list of actions. Arrow keys move, Escape closes and returns focus. */
defineProps<{
  /** Text on the button that opens the menu. */
  label: string;
  items: ReadonlyArray<MenuItem>;
}>();

const emit = defineEmits<{
  /** An enabled item was chosen; the payload is its id. */
  select: [id: string];
}>();

const baseId = useId();
const triggerId = `${baseId}-trigger`;
const listId = `${baseId}-list`;
const list = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const itemNodes = () => Array.from(list.value?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);

/** Index to focus for a navigation key, or -1 when the key is not one. */
function nextItemIndex(key: string, from: number, total: number): number {
  if (key === "ArrowDown") return (from + 1) % total;
  if (key === "ArrowUp") return (from - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

function close() {
  list.value?.hidePopover();
  document.getElementById(triggerId)?.focus();
}

/** An open popover no longer follows its trigger in the page, so its place is measured as page coordinates. */
function onBeforeToggle(event: ToggleEvent) {
  const trigger = document.getElementById(triggerId);
  if (event.newState !== "open" || !trigger) return;
  const rect = trigger.getBoundingClientRect();
  const isRtl = getComputedStyle(trigger).direction === "rtl";
  const fromRight = document.documentElement.clientWidth - rect.right - window.scrollX;
  const popover = event.currentTarget as HTMLElement;
  popover.style.setProperty("--pz-menu-top", `${rect.bottom + window.scrollY}px`);
  popover.style.setProperty("--pz-menu-left", isRtl ? "auto" : `${rect.left + window.scrollX}px`);
  popover.style.setProperty("--pz-menu-right", isRtl ? `${fromRight}px` : "auto");
}

function onToggle(event: ToggleEvent) {
  isOpen.value = event.newState === "open";
  if (isOpen.value) itemNodes()[0]?.focus();
}

function onListKeyDown(event: KeyboardEvent) {
  if (event.key === "Tab") {
    close();
    return;
  }
  const nodes = itemNodes();
  const from = nodes.findIndex((node) => node === document.activeElement);
  const target = nodes[nextItemIndex(event.key, from, nodes.length)];
  if (!target) return;
  event.preventDefault();
  target.focus();
}

function onTriggerKeyDown(event: KeyboardEvent) {
  if (event.key !== "ArrowDown") return;
  event.preventDefault();
  list.value?.showPopover();
}

function choose(item: MenuItem) {
  if (item.isDisabled) return;
  close();
  emit("select", item.id);
}
</script>

<template>
  <div class="pz-menu">
    <Button
      :id="triggerId"
      variant="quiet"
      :popovertarget="listId"
      aria-haspopup="menu"
      :aria-expanded="isOpen"
      :aria-controls="listId"
      @keydown="onTriggerKeyDown"
    >
      {{ label }}<span class="pz-menu__chevron" aria-hidden="true" />
    </Button>
    <div
      :id="listId"
      ref="list"
      popover="auto"
      role="menu"
      :aria-labelledby="triggerId"
      class="pz-menu__list"
      @beforetoggle="onBeforeToggle"
      @toggle="onToggle"
      @keydown="onListKeyDown"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        role="menuitem"
        tabindex="-1"
        class="pz-menu__item"
        :aria-disabled="item.isDisabled ? true : undefined"
        :data-danger="item.isDanger ? '' : undefined"
        @click="choose(item)"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
