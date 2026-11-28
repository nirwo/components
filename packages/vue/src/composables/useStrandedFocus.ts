import { onBeforeUnmount, onMounted } from "vue";
import type { Ref } from "vue";

/** The inert part of `root` that `element` sits in, if any. `root` itself does not count. */
function inertPartOf(root: HTMLElement, element: HTMLElement | null): Element | null {
  const part = element?.closest("[inert]") ?? null;
  return part && part !== root && root.contains(part) ? part : null;
}

/**
 * Remembers which element inside `root` holds keyboard focus, and keeps remembering it just
 * after `inert` has pushed focus out, when the browser has already dropped it to the page.
 * The returned function says whether focus was stranded that way, once: call it after the DOM
 * has updated (a `flush: "post"` watcher) following any change that makes a part inert, and give
 * focus a new home when it says yes.
 */
export function useStrandedFocus(root: Readonly<Ref<HTMLElement | null>>): () => boolean {
  let held: HTMLElement | null = null;
  let listened: HTMLElement | null = null;
  const onFocusIn = (event: FocusEvent) => {
    held = event.target as HTMLElement;
  };
  const onFocusOut = (event: FocusEvent) => {
    // Focus the person moved is theirs. Focus that `inert` pushed out is still ours to place.
    if (event.relatedTarget || !listened || !inertPartOf(listened, held)) held = null;
  };

  onMounted(() => {
    listened = root.value;
    listened?.addEventListener("focusin", onFocusIn);
    listened?.addEventListener("focusout", onFocusOut);
  });
  onBeforeUnmount(() => {
    listened?.removeEventListener("focusin", onFocusIn);
    listened?.removeEventListener("focusout", onFocusOut);
    listened = null;
    held = null;
  });

  return () => {
    if (!root.value || !inertPartOf(root.value, held)) return false;
    held = null;
    return true;
  };
}
