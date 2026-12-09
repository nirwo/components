/** @type {WeakMap<Element, Set<string>>} */
const wiredSelectors = new WeakMap();

/**
 * Runs `setup` once for each element under `root` that matches `selector`.
 * Every behaviour goes through this so that calling init() twice never double-binds.
 * Tracking is per selector, so two behaviours can share one element, and a component with
 * broken markup is reported and skipped instead of stopping the rest of the page.
 * @param {ParentNode} root
 * @param {string} selector
 * @param {(element: HTMLElement) => void} setup
 */
export function each(root, selector, setup) {
  for (const element of root.querySelectorAll(selector)) {
    const wired = wiredSelectors.get(element) ?? new Set();
    if (wired.has(selector)) continue;
    wired.add(selector);
    wiredSelectors.set(element, wired);
    try {
      setup(element);
    } catch (error) {
      console.error(`Prism: could not set up "${selector}".`, element, error);
    }
  }
}

/**
 * Tells the page that a component changed, the way React's onValueChange would.
 * @param {Element} element
 * @param {string} name event name without the `pz:` prefix
 * @param {unknown} detail
 */
export function emit(element, name, detail) {
  element.dispatchEvent(new CustomEvent(`pz:${name}`, { bubbles: true, detail }));
}
