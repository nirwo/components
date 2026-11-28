import { inject } from "vue";
import type { InjectionKey } from "vue";

import type { ShowToast } from "../types/overlays";

/** Carries the show function from a ToastProvider to everything inside it. */
export const TOAST_KEY: InjectionKey<ShowToast> = Symbol("prism-toast");

/**
 * Returns a function that shows a toast. Call `useToast()` in the setup of a component rendered
 * inside a ToastProvider, then call the returned function from event handlers.
 */
export function useToast(): ShowToast {
  const show = inject(TOAST_KEY, null);
  if (!show) throw new Error("useToast must be used inside a <ToastProvider>.");
  return show;
}
