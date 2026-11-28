import { onBeforeUnmount, onMounted, ref, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref } from "vue";

export type EnterViewOptions = {
  /** Shrinks or grows the viewport edge that counts, in IntersectionObserver syntax. */
  rootMargin?: string;
  /** Stop watching after the first time the element is seen. */
  once?: MaybeRefOrGetter<boolean | undefined>;
  /** Skip observing altogether. */
  isDisabled?: MaybeRefOrGetter<boolean | undefined>;
};

/** Whether the element has scrolled into view. Starts false and only changes after mount. */
export function useEnterView(element: Readonly<Ref<Element | null>>, options: EnterViewOptions = {}): Readonly<Ref<boolean>> {
  const { rootMargin = "0px" } = options;
  const isOnce = () => toValue(options.once) ?? true;
  const isDisabled = () => toValue(options.isDisabled) ?? false;
  const isInView = ref(false);
  let observer: IntersectionObserver | null = null;

  const stop = () => {
    observer?.disconnect();
    observer = null;
  };
  const start = () => {
    stop();
    const target = element.value;
    if (isDisabled() || !target || typeof IntersectionObserver === "undefined") return;
    const watching = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        isInView.value = entry.isIntersecting;
        if (entry.isIntersecting && isOnce()) watching.disconnect();
      },
      { rootMargin },
    );
    watching.observe(target);
    observer = watching;
  };

  onMounted(start);
  watch([element, isOnce, isDisabled], start, { flush: "post" });
  onBeforeUnmount(stop);

  return isInView;
}

/** True when any part of the element is inside the viewport right now. Call after mount only. */
export function isInViewport(element: Element): boolean {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
}
