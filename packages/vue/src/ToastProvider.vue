<script setup lang="ts">
import { onMounted, provide, ref } from "vue";

import Button from "./Button.vue";
import OverlayPartsClose from "./OverlayPartsClose.vue";
import OverlayPartsIcon from "./OverlayPartsIcon.vue";
import { TOAST_KEY } from "./composables/useToast";
import { useToastStack } from "./composables/useToastStack";
import type { ToastRecord } from "./composables/useToastStack";
import type { OverlayGlyph } from "./lib/overlays-glyphs";
import type { ToastTone } from "./types/overlays";

const DEFAULT_DURATION_MS = 6000;
const TONE_GLYPHS: Record<ToastTone, OverlayGlyph> = { neutral: "info", success: "check", danger: "warning" };

/**
 * Holds the toast stack for everything in its default slot; components there call `useToast()`.
 * Timers pause while the stack is hovered or focused. `class` and other attributes land on the
 * toast region, because the slot content is rendered beside it without a wrapper.
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Accessible name of the toast region. */
    label?: string;
    /** Accessible name of each toast's close button. */
    dismissLabel?: string;
    /** Default time on screen, in milliseconds. */
    duration?: number;
  }>(),
  { label: "Notifications", dismissLabel: "Dismiss", duration: DEFAULT_DURATION_MS },
);

const region = ref<HTMLElement | null>(null);
const isHovered = ref(false);
const isFocused = ref(false);
const isPaused = ref(false);
const { toasts, show, dismiss } = useToastStack(() => props.duration, isPaused);

provide(TOAST_KEY, show);

function setPause(change: { isHovered?: boolean; isFocused?: boolean }) {
  isHovered.value = change.isHovered ?? isHovered.value;
  isFocused.value = change.isFocused ?? isFocused.value;
  isPaused.value = isHovered.value || isFocused.value;
}

function onFocusOut(event: FocusEvent) {
  const next = event.relatedTarget;
  if (!(next instanceof Node) || !region.value?.contains(next)) setPause({ isFocused: false });
}

function selectAction(toast: ToastRecord) {
  toast.action?.onSelect();
  dismiss(toast.id);
}

// The top layer keeps the stack above page content and clear of transformed ancestors.
onMounted(() => {
  const element = region.value;
  if (element && typeof element.showPopover === "function" && !element.matches(":popover-open")) element.showPopover();
});
</script>

<template>
  <slot />
  <section
    ref="region"
    v-bind="$attrs"
    popover="manual"
    class="pz-toasts"
    :aria-label="label"
    @pointerenter="setPause({ isHovered: true })"
    @pointerleave="setPause({ isHovered: false })"
    @focusin="setPause({ isFocused: true })"
    @focusout="onFocusOut"
  >
    <ol class="pz-toasts__list" aria-live="polite" aria-relevant="additions text">
      <li v-for="toast in toasts" :key="toast.id" class="pz-toasts__item" :data-state="toast.isLeaving ? 'closing' : 'open'">
        <div class="pz-toasts__clip">
          <div class="pz-toast" :data-tone="toast.tone ?? 'neutral'" :role="toast.tone === 'danger' ? 'alert' : undefined">
            <OverlayPartsIcon :glyph="TONE_GLYPHS[toast.tone ?? 'neutral']" class="pz-toast__icon" />
            <div class="pz-toast__text">
              <p class="pz-toast__title" dir="auto">{{ toast.title }}</p>
              <p v-if="toast.description" class="pz-toast__description" dir="auto">{{ toast.description }}</p>
              <Button v-if="toast.action" variant="quiet" size="sm" class="pz-toast__action" @click="selectAction(toast)">
                {{ toast.action.label }}
              </Button>
            </div>
            <OverlayPartsClose :label="`${dismissLabel}: ${toast.title}`" @click="dismiss(toast.id)" />
          </div>
        </div>
      </li>
    </ol>
  </section>
</template>
