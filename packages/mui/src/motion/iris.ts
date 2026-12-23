// Copied from packages/react/src/motion/iris.ts by tools/build-mui.mjs. Edit the React file, then run the tool.
const DURATION_MS = 750;
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
/** On <html> while an iris opens, so the kit leaves the page's own view transitions alone. */
const OPENING_ATTRIBUTE = "data-pz-iris";

let latest: ViewTransition | null = null;

/**
 * Applies a change of look so that the new page opens as a circle out of the control that asked
 * for it. `update` has to change the page before it returns, or before the promise it returns
 * settles. Browsers without view transitions, and visitors who asked for less motion, get the
 * change at once.
 */
export function openIris(origin: Element, update: () => void | Promise<void>): void {
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isCalm || !document.startViewTransition) {
    void update();
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const page = document.documentElement;
  page.setAttribute(OPENING_ATTRIBUTE, "");
  const transition = document.startViewTransition(update);
  latest = transition;
  transition.ready
    .then(() =>
      page.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: DURATION_MS, easing: EASING, pseudoElement: "::view-transition-new(root)" },
      ),
    )
    // A second change before the first has opened skips it; the page is already right.
    .catch(() => {});
  const settle = () => {
    if (latest === transition) page.removeAttribute(OPENING_ATTRIBUTE);
  };
  transition.finished.then(settle, settle);
}
