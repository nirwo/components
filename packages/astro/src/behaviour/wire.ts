/**
 * Runs a behaviour initialiser from @prism/html now, and again after each client-side page
 * change when the site uses Astro's view transitions. The initialisers skip what is already wired.
 */
export function wire(init: (root: ParentNode) => void): void {
  init(document);
  document.addEventListener("astro:page-load", () => init(document));
}
