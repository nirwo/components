<script setup lang="ts">
import { ref, useId } from "vue";

import Button from "./Button.vue";
import { measurePlacement, toPlacementLength } from "./lib/overlays-placement";
import type { PopoverAlign } from "./lib/overlays-placement";
import type { OverlayButtonSize, OverlayButtonVariant } from "./types/overlays";

/**
 * Button that opens a small non-modal panel. Escape or a click elsewhere closes it and focus returns.
 * Emits `toggle` when the panel opens or closes: the native event does not bubble out of the panel.
 * Slots: default (the panel content) and `label` (rich trigger content; wins over the `label` prop).
 */
const props = withDefaults(
  defineProps<{
    /** Text of the trigger button. */
    label?: string;
    /** Which edge of the trigger the panel lines up with. It flips when there is no room. */
    align?: PopoverAlign;
    variant?: OverlayButtonVariant;
    size?: OverlayButtonSize;
  }>(),
  { align: "start", variant: "quiet", size: "md" },
);

const emit = defineEmits<{
  /** Fired after the panel opens or closes, however it happened. */
  toggle: [payload: { isOpen: boolean }];
}>();

const panelId = useId();
const wrapper = ref<HTMLElement | null>(null);
const panel = ref<HTMLElement | null>(null);

// Runs before the browser toggles the popover, so the panel never paints in the wrong place.
function place() {
  if (!wrapper.value || !panel.value) return;
  const placement = measurePlacement(wrapper.value, props.align);
  panel.value.style.setProperty("--pz-popover-top", toPlacementLength(placement.top));
  panel.value.style.setProperty("--pz-popover-left", toPlacementLength(placement.left));
  panel.value.style.setProperty("--pz-popover-right", toPlacementLength(placement.right));
}

function onToggle() {
  emit("toggle", { isOpen: panel.value?.matches(":popover-open") ?? false });
}
</script>

<template>
  <span ref="wrapper" class="pz-popover">
    <Button :variant="variant" :size="size" :popovertarget="panelId" @click="place">
      <slot name="label">{{ label }}</slot>
    </Button>
    <div :id="panelId" ref="panel" popover="auto" class="pz-popover__panel" @toggle="onToggle"><slot /></div>
  </span>
</template>
