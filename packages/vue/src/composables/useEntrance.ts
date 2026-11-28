import { computed, onMounted, ref, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

import { isInViewport, useEnterView } from "./useEnterView";
import { prefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * `idle`: script has not touched the element, so server markup and CSS decide what shows.
 * `waiting`: hidden, off-screen, ready to play. `in`: playing or finished.
 */
export type EntranceState = "idle" | "waiting" | "in";

export type EntranceOptions = {
  /** Play the first time only. When false it resets each time the element leaves. */
  once?: MaybeRefOrGetter<boolean | undefined>;
  isDisabled?: MaybeRefOrGetter<boolean | undefined>;
};

/**
 * Decides when an entrance may play. An element already on screen at mount is never hidden by
 * script, so nothing that was readable flickers away; one below the fold waits for the scroll.
 * It plays as soon as any part of the element shows: the viewport is watched edge to edge, with
 * no margin, so nothing on screen can stay hidden, not even the last thing on a short page.
 */
export function useEntrance(element: Readonly<Ref<Element | null>>, options: EntranceOptions = {}): Readonly<Ref<EntranceState>> {
  const isDisabled = () => toValue(options.isDisabled) ?? false;
  const isArmed = ref(false);
  const hasBeenSeen = ref(false);
  const isSeen = useEnterView(element, options);

  const arm = () => {
    const target = element.value;
    if (isDisabled() || !target || prefersReducedMotion()) return;
    if (!isInViewport(target)) isArmed.value = true;
  };
  onMounted(arm);
  watch(isDisabled, arm, { flush: "post" });
  watch(isSeen, (seen) => {
    if (seen) hasBeenSeen.value = true;
  }, { flush: "sync" });

  return computed<EntranceState>(() => {
    if (isDisabled()) return "idle";
    if (isSeen.value) return "in";
    return isArmed.value || hasBeenSeen.value ? "waiting" : "idle";
  });
}
