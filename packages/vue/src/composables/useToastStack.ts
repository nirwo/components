import { onBeforeUnmount, ref, watch } from "vue";
import type { Ref } from "vue";

import type { ShowToast, ToastOptions } from "../types/overlays";

export interface ToastRecord extends ToastOptions {
  id: number;
  isLeaving: boolean;
}

/** Must cover the exit transition in overlays.css. */
const EXIT_MS = 260;

/** Timeouts keyed by toast id, so each one can be stopped alone or all together. */
function createTimers() {
  const handles = new Map<number, number>();
  const stop = (id: number) => {
    window.clearTimeout(handles.get(id));
    handles.delete(id);
  };
  const start = (id: number, delay: number, run: () => void) => {
    stop(id);
    handles.set(id, window.setTimeout(run, delay));
  };
  const stopAll = () => [...handles.keys()].forEach(stop);
  return { start, stop, stopAll };
}

/**
 * The toast list of one ToastProvider: adds toasts, counts each one down unless `isPaused`,
 * and removes a dismissed toast once its exit motion has played. Timers only start in the browser.
 */
export function useToastStack(defaultDuration: () => number, isPaused: Ref<boolean>) {
  const toasts = ref<ReadonlyArray<ToastRecord>>([]);
  const countdowns = createTimers();
  const exits = createTimers();
  let lastId = 0;

  const remove = (id: number) => {
    exits.stop(id);
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  };

  const dismiss = (id: number) => {
    const target = toasts.value.find((toast) => toast.id === id);
    if (!target || target.isLeaving) return;
    countdowns.stop(id);
    toasts.value = toasts.value.map((toast) => (toast.id === id ? { ...toast, isLeaving: true } : toast));
    exits.start(id, EXIT_MS, () => remove(id));
  };

  const startCountdown = (toast: ToastRecord) => {
    const duration = toast.duration ?? 0;
    if (isPaused.value || toast.isLeaving || duration <= 0) return;
    countdowns.start(toast.id, duration, () => dismiss(toast.id));
  };

  const show: ShowToast = (options) => {
    lastId += 1;
    // An option passed as undefined must not erase the default.
    const duration = options.duration ?? defaultDuration();
    const record: ToastRecord = { ...options, duration, id: lastId, isLeaving: false };
    toasts.value = [...toasts.value, record];
    startCountdown(record);
  };

  // Like React's, a paused countdown starts over from its full duration when the pause ends.
  watch(isPaused, () => {
    countdowns.stopAll();
    toasts.value.forEach(startCountdown);
  });
  onBeforeUnmount(() => {
    countdowns.stopAll();
    exits.stopAll();
  });

  return { toasts, show, dismiss };
}
