<script setup lang="ts">
import { computed, onMounted, onUpdated, ref, shallowRef } from "vue";

import { useEnterView } from "./composables/useEnterView";
import { useEntrance } from "./composables/useEntrance";
import { prefersReducedMotion } from "./composables/usePrefersReducedMotion";
import type { RevealVariant } from "./types/motion-entrance";

/** The scroll-linked entrance has finished by the time the element's top passes mid-viewport. */
const SETTLED_MARGIN = "0px 0px -50% 0px";

type Driver = "none" | "scroll" | "timed";

/**
 * Content that enters as it scrolls into view. Without script, or with reduced motion, it is
 * simply there. Text nodes are not children: with `stagger`, wrap each piece in an element.
 */
const props = withDefaults(
  defineProps<{
    /** Element to render. Use `ul`, `section`, `li` and so on to keep the markup meaningful. */
    as?: string;
    /** How the content arrives. `rise` lifts 16px, `blur` clears a soft blur, `scale` grows from 94%. */
    variant?: RevealVariant;
    /** Animate each direct child in turn instead of the wrapper. A number is the gap in milliseconds. */
    stagger?: boolean | number;
    /** Milliseconds to wait before a timed entrance. Ignored where the entrance is linked to scroll. */
    delay?: number;
    /** Reveal once and stay. When false the content leaves again as it scrolls out. */
    once?: boolean;
  }>(),
  { as: "div", variant: "rise", stagger: false, delay: 0, once: true },
);

const root = ref<HTMLElement | null>(null);
const lastMover = shallowRef<Element | null>(null);
/** Scroll-linked CSS where the browser has it, and a timed entrance otherwise. Chosen after mount. */
const driver = ref<Driver>("none");

const entrance = useEntrance(root, { once: () => props.once, isDisabled: () => driver.value !== "timed" });
const isSettled = useEnterView(lastMover, {
  rootMargin: SETTLED_MARGIN,
  isDisabled: () => driver.value !== "scroll" || !props.once,
});

const revealState = computed(() => {
  if (isSettled.value) return "done";
  return entrance.value === "idle" ? undefined : entrance.value;
});
const vars = computed(() => ({
  ...(props.delay ? { "--pz-reveal-delay": `${props.delay}ms` } : {}),
  ...(typeof props.stagger === "number" ? { "--pz-reveal-stagger": `${props.stagger}ms` } : {}),
}));

/** With stagger each child has its own scroll range, so the last child decides when all are done. */
function findLastMover() {
  const wrapper = root.value;
  lastMover.value = props.stagger === false ? wrapper : (wrapper?.lastElementChild ?? wrapper);
}

onMounted(() => {
  findLastMover();
  if (prefersReducedMotion()) return;
  driver.value = CSS.supports("animation-timeline: view()") ? "scroll" : "timed";
});
onUpdated(findLastMover);
</script>

<template>
  <component
    :is="as"
    ref="root"
    class="pz-reveal"
    :data-variant="variant"
    :data-stagger="stagger === false ? undefined : ''"
    :data-reveal="revealState"
    :style="vars"
  >
    <slot />
  </component>
</template>
