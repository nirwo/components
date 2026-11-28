import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { Ref } from "vue";

/**
 * True while the element is in the viewport and the tab is visible. Starts true, so a loop
 * written in CSS runs before script arrives. Use it to stop loops nobody can see.
 */
export function useIsOnScreen(element: Readonly<Ref<Element | null>>): Readonly<Ref<boolean>> {
  const isInView = ref(true);
  const isTabVisible = ref(true);
  let observer: IntersectionObserver | null = null;
  const syncTab = () => {
    isTabVisible.value = document.visibilityState === "visible";
  };

  onMounted(() => {
    syncTab();
    document.addEventListener("visibilitychange", syncTab);
    if (!element.value || typeof IntersectionObserver === "undefined") return;
    observer = new IntersectionObserver(([entry]) => {
      isInView.value = entry?.isIntersecting ?? true;
    });
    observer.observe(element.value);
  });
  onBeforeUnmount(() => {
    observer?.disconnect();
    document.removeEventListener("visibilitychange", syncTab);
  });

  return computed(() => isInView.value && isTabVisible.value);
}
