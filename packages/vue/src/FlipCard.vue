<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";

import { useStrandedFocus } from "./composables/useStrandedFocus";

import type { FlipCardSide } from "./types/motion-light";

/**
 * A card with two faces, the `#front` and `#back` slots. A real button on each face turns it over
 * on the spring; the face you cannot see is inert, and the card is as tall as its taller face so
 * nothing around it moves. Keyboard focus follows every flip that hides the face it was on,
 * whoever asked for the flip, and lands on the other face's button. Under reduced motion the
 * faces cross-fade instead of turning. Bind `v-model:is-flipped`, or leave it unbound and pass
 * `defaultFlipped`. A bound `isFlipped` is always what shows: a press only emits `update:isFlipped`.
 */
const props = withDefaults(
  defineProps<{
    /** Text of the button on the front that turns the card over, e.g. "Show the numbers". */
    flipLabel: string;
    /** Text of the button on the back that turns it front again, e.g. "Back to the episode". */
    returnLabel: string;
    /** Controlled side, true for the back. Leave unbound to let the card keep its own. */
    isFlipped?: boolean;
    /** Side shown at first when `v-model:is-flipped` is not bound. */
    defaultFlipped?: boolean;
  }>(),
  { isFlipped: undefined, defaultFlipped: false },
);

const emit = defineEmits<{
  /** One of the card's buttons was pressed; `true` asks for the back. */
  "update:isFlipped": [isFlipped: boolean];
}>();
const inner = ref(props.defaultFlipped);
const isFlipped = computed(() => props.isFlipped ?? inner.value);
const root = ref<HTMLElement | null>(null);
const takeStrandedFocus = useStrandedFocus(root);

// A face only becomes inert once script runs: without script both faces are laid out to be read.
const isEnhanced = ref(false);
onMounted(() => {
  isEnhanced.value = true;
});

const faces = computed<ReadonlyArray<{ side: FlipCardSide; isShown: boolean; label: string }>>(() => [
  { side: "front", isShown: !isFlipped.value, label: props.flipLabel },
  { side: "back", isShown: isFlipped.value, label: props.returnLabel },
]);

function flip() {
  const next = !isFlipped.value;
  if (props.isFlipped === undefined) inner.value = next;
  emit("update:isFlipped", next);
}

// Nothing is remembered between flips: focus moves only when the face holding it has just gone inert.
watch(
  isFlipped,
  (flipped) => {
    if (!takeStrandedFocus()) return;
    const side: FlipCardSide = flipped ? "back" : "front";
    root.value?.querySelector<HTMLElement>(`[data-side="${side}"] > .pz-flip__button`)?.focus();
  },
  { flush: "post" },
);
</script>

<template>
  <div ref="root" class="pz-flip" :data-flipped="isFlipped ? '' : undefined">
    <div class="pz-flip__turn">
      <div v-for="face in faces" :key="face.side" class="pz-flip__face" :data-side="face.side" :inert="isEnhanced && !face.isShown">
        <div class="pz-flip__content"><slot :name="face.side" /></div>
        <button type="button" class="pz-flip__button" @click="flip">
          {{ face.label }}
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path
              d="M3 6.5h8.5a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H7M3 6.5l2.5-2.5M3 6.5 5.5 9"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
