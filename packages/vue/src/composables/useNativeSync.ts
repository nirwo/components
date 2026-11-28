import { nextTick } from "vue";
import type { Ref } from "vue";

type NativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const CONTROL_SELECTOR = "input, select, textarea";

const isControl = (element: HTMLElement): element is NativeControl => element.matches(CONTROL_SELECTOR);

function controlsOf(root: HTMLElement | null): NativeControl[] {
  if (!root) return [];
  return isControl(root) ? [root] : Array.from(root.querySelectorAll<NativeControl>(CONTROL_SELECTOR));
}

function write(control: NativeControl, state: boolean | string | undefined) {
  if (typeof state === "boolean" && control instanceof HTMLInputElement) {
    if (control.checked !== state) control.checked = state;
  } else if (typeof state === "string" && control.value !== state) {
    control.value = state;
  }
}

/**
 * Keeps native controls honest when a parent binds the value one-way and does not accept a change:
 * the browser has already shown the user's new state, while the model still holds the old one.
 * Call the returned function after emitting. On the next tick it writes the model back to every control
 * in `root` that disagrees. `stateOf` returns a boolean for `checked`, a string for `value`, or undefined to skip.
 */
export function useNativeSync(
  root: Readonly<Ref<HTMLElement | null>>,
  stateOf: (control: NativeControl) => boolean | string | undefined,
): () => void {
  const sync = () => controlsOf(root.value).forEach((control) => write(control, stateOf(control)));
  return () => {
    void nextTick(sync);
  };
}
