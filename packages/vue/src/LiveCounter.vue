<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";

import Button from "./Button.vue";
import { useSnapshot } from "./composables/useSnapshot";
import { headingTag } from "./lib/heading";

import type { WidgetHeadingLevel } from "./types/widgets";

const DEFAULT_ANNOUNCE_MS = 10_000;

/**
 * A live number with a pause control. Screen readers hear it on a slow clock, and not at all while paused.
 * Use `v-model:is-paused` to control the pause, or leave it unbound and pass `defaultIsPaused`.
 */
const props = withDefaults(
  defineProps<{
    title: string;
    /** The current reading. Pass a new value whenever it changes. */
    value: number;
    /** What is being counted, e.g. "listening now". */
    unit: string;
    format?: (value: number) => string;
    /** Whether updates start paused when `v-model:is-paused` is not bound. */
    defaultIsPaused?: boolean;
    /** Screen readers hear the value at most this often. */
    announceEveryMs?: number;
    headingLevel?: WidgetHeadingLevel;
  }>(),
  { format: (value: number) => String(value), defaultIsPaused: false, announceEveryMs: DEFAULT_ANNOUNCE_MS, headingLevel: 3 },
);

const isPaused = defineModel<boolean | undefined>("isPaused", { default: undefined });
const titleId = useId();
const inner = ref(props.defaultIsPaused);
const frozen = ref<number | null>(null);
const isHeld = computed(() => isPaused.value ?? inner.value);
const snapshot = useSnapshot(
  () => props.value,
  () => isHeld.value,
  () => props.announceEveryMs,
);
const shown = computed(() => (isHeld.value ? (frozen.value ?? snapshot.value.now) : props.value));
const heading = computed(() => headingTag(props.headingLevel));

const change = computed(() => {
  const delta = shown.value - snapshot.value.before;
  if (delta > 0) return { direction: "up", text: `Up ${props.format(delta)} from a moment ago` };
  if (delta < 0) return { direction: "down", text: `Down ${props.format(-delta)} from a moment ago` };
  return { direction: "flat", text: "No change from a moment ago" };
});

// Freezes the figure at the moment of pausing, whether the button or the bound state paused it.
watch(isHeld, (isNowHeld) => {
  frozen.value = isNowHeld ? props.value : null;
});

function toggle() {
  const next = !isHeld.value;
  inner.value = next;
  isPaused.value = next;
}
</script>

<template>
  <div class="pz-surface pz-widget" data-tone="raised" role="group" :aria-labelledby="titleId">
    <div class="pz-widget__head">
      <component :is="heading" :id="titleId" class="pz-widget__title">{{ title }}</component>
      <span class="pz-badge" :class="{ 'pz-live__badge': !isHeld }" :data-tone="isHeld ? 'neutral' : 'primary'">{{
        isHeld ? "Paused" : "Live"
      }}</span>
    </div>
    <div>
      <p class="pz-widget__figure">{{ format(shown) }}</p>
      <p class="pz-widget__note">{{ unit }}</p>
    </div>
    <p class="pz-trend" :data-direction="change.direction">{{ change.text }}</p>
    <p class="pz-sr" :aria-live="isHeld ? 'off' : 'polite'" aria-atomic="true">{{ format(snapshot.now) }} {{ unit }}</p>
    <Button variant="quiet" class="pz-widget__action" @click="toggle">
      {{ isHeld ? "Resume updates" : "Pause updates" }}
    </Button>
  </div>
</template>
