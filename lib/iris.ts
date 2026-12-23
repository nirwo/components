import { flushSync } from "react-dom";

const DURATION_MS = 750;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Applies a change of look so that the new page opens out of the control that asked for it.
 * Browsers without view transitions, and visitors who asked for less motion, get the change at once.
 */
export function openFrom(origin: Element, update: () => void) {
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isCalm || !document.startViewTransition) return update();

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => flushSync(update));
  transition.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: DURATION_MS, easing: EASING, pseudoElement: "::view-transition-new(root)" },
      ),
    )
    // A second change before the first has opened skips it; the page is already right.
    .catch(() => {});
}
