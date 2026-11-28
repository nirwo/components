import { onBeforeUnmount, onMounted, ref } from "vue";
import type { Ref } from "vue";

const QUERY = "(prefers-reduced-motion: reduce)";

/** True when the visitor asked for less motion. False on the server and until mounted. */
export function usePrefersReducedMotion(): Readonly<Ref<boolean>> {
  const isReduced = ref(false);
  let media: MediaQueryList | null = null;
  const sync = () => {
    isReduced.value = media?.matches ?? false;
  };
  onMounted(() => {
    media = window.matchMedia(QUERY);
    sync();
    media.addEventListener("change", sync);
  });
  onBeforeUnmount(() => media?.removeEventListener("change", sync));
  return isReduced;
}

/** One-off check for handlers and effects. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}
