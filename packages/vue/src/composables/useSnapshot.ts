import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { Ref } from "vue";

export interface Snapshot {
  now: number;
  before: number;
}

/**
 * Samples a fast-changing value on a slow clock, keeping the sample before it for comparison.
 * The clock only runs in the browser, and stops while paused.
 */
export function useSnapshot(value: () => number, isPaused: () => boolean, intervalMs: () => number): Ref<Snapshot> {
  const snapshot = ref<Snapshot>({ now: value(), before: value() });
  let timer: ReturnType<typeof setInterval> | undefined;
  let isMounted = false;

  const sample = () => {
    const latest = value();
    if (snapshot.value.now !== latest) snapshot.value = { now: latest, before: snapshot.value.now };
  };
  const stop = () => {
    clearInterval(timer);
    timer = undefined;
  };
  const restart = () => {
    stop();
    if (isMounted && !isPaused()) timer = setInterval(sample, intervalMs());
  };

  onMounted(() => {
    isMounted = true;
    restart();
  });
  watch([isPaused, intervalMs], restart);
  onBeforeUnmount(stop);

  return snapshot;
}
