<script setup lang="ts">
import { cloneVNode, Comment, onBeforeUnmount, ref, Text, useId, useSlots, watch } from "vue";
import type { VNode } from "vue";

/**
 * A short description that appears when its control is hovered or focused. Escape hides it.
 * The default slot takes one focusable element, such as a button or link; it is given
 * `aria-describedby` pointing at the tooltip (added to any value it already has).
 */
withDefaults(
  defineProps<{
    /** Short plain-text description of the control. */
    content: string;
    /** Which side of the control the tooltip sits on. */
    side?: "top" | "bottom";
  }>(),
  { side: "top" },
);

const slots = useSlots();
const bubbleId = useId();
const isOpen = ref(false);

const isControl = (node: VNode) => node.type !== Comment && node.type !== Text;

/** The slotted control, described by the bubble. */
function DescribedControl() {
  const control = slots.default?.().find(isControl);
  if (!control) return null;
  const existing: unknown = control.props?.["aria-describedby"];
  const describedBy = typeof existing === "string" && existing ? `${existing} ${bubbleId}` : bubbleId;
  return cloneVNode(control, { "aria-describedby": describedBy });
}

function onDocumentKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape") isOpen.value = false;
}

function onFocusIn(event: FocusEvent) {
  if ((event.target as HTMLElement).matches(":focus-visible")) isOpen.value = true;
}

const stopListening = () => document.removeEventListener("keydown", onDocumentKeyDown);
watch(isOpen, (isNowOpen) => {
  if (isNowOpen) document.addEventListener("keydown", onDocumentKeyDown);
  else stopListening();
});
onBeforeUnmount(stopListening);
</script>

<template>
  <span
    class="pz-tip"
    @mouseenter="isOpen = true"
    @mouseleave="isOpen = false"
    @focusin="onFocusIn"
    @focusout="isOpen = false"
  >
    <DescribedControl />
    <span :id="bubbleId" role="tooltip" class="pz-tip__bubble" :data-side="side" :data-open="isOpen ? '' : undefined" dir="auto">
      {{ content }}
    </span>
  </span>
</template>
