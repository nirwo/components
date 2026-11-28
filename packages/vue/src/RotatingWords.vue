<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

import { useIsOnScreen } from "./composables/useIsOnScreen";
import { usePrefersReducedMotion } from "./composables/usePrefersReducedMotion";

const DEFAULT_INTERVAL_MS = 2600;

/**
 * One slot in a sentence that cycles through phrases. The slot is a button: press it to pause
 * or resume. It also holds still while hovered, focused from the keyboard, off-screen or in a
 * hidden tab. Focus left behind by a mouse press does not hold it, so resuming resumes.
 * Bind `v-model:is-paused` to control the pause, or leave it unbound and pass `defaultIsPaused`.
 * A bound `isPaused` is always what shows: a press only emits `update:isPaused`.
 */
const props = withDefaults(
  defineProps<{
    /** The phrases to cycle through, in order. The first one is what the server renders. */
    words: ReadonlyArray<string>;
    /** Milliseconds each phrase stays before the next rolls in. */
    interval?: number;
    /** Controlled pause. While bound, a press changes nothing by itself: it emits `update:isPaused`. */
    isPaused?: boolean;
    /** Paused at first when `v-model:is-paused` is not bound. */
    defaultIsPaused?: boolean;
    /** What assistive tech reads in place of the moving slot. Defaults to the phrases joined by commas. */
    readAs?: string;
    /** Name of the slot's button while it is rotating. */
    pauseLabel?: string;
    /** Name of the slot's button while it is paused. */
    playLabel?: string;
    /** Name of the slot's button under reduced motion, where a press shows the next phrase. */
    nextLabel?: string;
  }>(),
  {
    interval: DEFAULT_INTERVAL_MS,
    isPaused: undefined,
    defaultIsPaused: false,
    readAs: undefined,
    pauseLabel: "Pause rotating text",
    playLabel: "Resume rotating text",
    nextLabel: "Show next phrase",
  },
);

const emit = defineEmits<{
  /** The visitor pressed the slot to pause (`true`) or resume (`false`). */
  "update:isPaused": [isPaused: boolean];
}>();

const root = ref<HTMLElement | null>(null);
const slot = ref<HTMLButtonElement | null>(null);
const index = ref(0);
const hasRolled = ref(false);
const inner = ref(props.defaultIsPaused);
const isHovered = ref(false);
const isKeyboardFocused = ref(false);
const isOnScreen = useIsOnScreen(root);
const isReduced = usePrefersReducedMotion();

const isHeld = computed(() => props.isPaused ?? inner.value);
const count = computed(() => props.words.length);
const isEngaged = computed(() => isHovered.value || isKeyboardFocused.value);
const isRunning = computed(
  () => !isHeld.value && !isEngaged.value && isOnScreen.value && !isReduced.value && count.value > 1,
);
const buttonLabel = computed(() => {
  if (isReduced.value) return props.nextLabel;
  return isHeld.value ? props.playLabel : props.pauseLabel;
});

function wordState(position: number): "current" | "prev" | "idle" {
  if (position === index.value) return "current";
  return position === (index.value - 1 + count.value) % count.value ? "prev" : "idle";
}

function showNext() {
  index.value = (index.value + 1) % count.value;
}

function onPress() {
  if (isReduced.value) {
    showNext();
    return;
  }
  const next = !isHeld.value;
  if (props.isPaused === undefined) inner.value = next;
  emit("update:isPaused", next);
}

function onFocus(event: FocusEvent) {
  isKeyboardFocused.value = (event.currentTarget as HTMLElement).matches(":focus-visible");
}

let widthObserver: ResizeObserver | null = null;
/** Keeps the slot exactly as wide as the phrase it is showing, so CSS can ease between widths. */
function followSlotWidth() {
  widthObserver?.disconnect();
  widthObserver = null;
  const button = slot.value;
  const current = button?.querySelector<HTMLElement>('[data-state="current"]');
  if (!button || !current) return;
  const fit = () => button.style.setProperty("--pz-rotator-w", `${current.getBoundingClientRect().width}px`);
  fit();
  widthObserver = new ResizeObserver(fit);
  widthObserver.observe(current);
}

let timer: ReturnType<typeof setInterval> | undefined;
function restartTimer() {
  clearInterval(timer);
  timer = undefined;
  if (!isRunning.value) return;
  timer = setInterval(() => {
    hasRolled.value = true;
    showNext();
  }, props.interval);
}

onMounted(() => {
  followSlotWidth();
  restartTimer();
});
watch(index, followSlotWidth, { flush: "post" });
watch([isRunning, () => props.interval, count], restartTimer);
onBeforeUnmount(() => {
  widthObserver?.disconnect();
  clearInterval(timer);
});
</script>

<template>
  <span
    ref="root"
    class="pz-rotator"
    :data-rolling="hasRolled ? '' : undefined"
    @pointerenter="isHovered = true"
    @pointerleave="isHovered = false"
  >
    <span class="pz-sr">{{ readAs ?? words.join(", ") }}</span>
    <button
      ref="slot"
      type="button"
      class="pz-rotator__slot"
      :aria-label="buttonLabel"
      :data-paused="isHeld && !isReduced ? '' : undefined"
      @click="onPress"
      @focus="onFocus"
      @blur="isKeyboardFocused = false"
    >
      <span
        v-for="(word, position) in words"
        :key="position"
        class="pz-rotator__word"
        :data-state="wordState(position)"
        aria-hidden="true"
      >{{ word }}</span>
    </button>
  </span>
</template>
