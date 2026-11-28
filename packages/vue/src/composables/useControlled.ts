import { computed, shallowRef } from "vue";
import type { WritableComputedRef } from "vue";

/**
 * A value the parent may own (`v-model`, or a one-way binding) or the component may keep for itself.
 * While `bound()` returns anything but `undefined`, that is the value and writing only calls `request`,
 * so a parent that ignores the request stays in charge. Otherwise the component keeps its own value,
 * starting from `initial`. Writing the value already held asks for nothing.
 */
export function useControlled<T, Own = T>(
  bound: () => T | undefined,
  initial: Own,
  request: (next: T) => void,
): WritableComputedRef<T | Own, T> {
  const own = shallowRef<T | Own>(initial);
  const read = (): T | Own => {
    const value = bound();
    return value === undefined ? own.value : value;
  };
  return computed({
    get: read,
    set(next) {
      if (Object.is(next, read())) return;
      if (bound() === undefined) own.value = next;
      request(next);
    },
  });
}
