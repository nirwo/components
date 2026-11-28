# Brief: Prism motion for plain HTML, one family

Repo: `/Users/nirwolff/AI Development/componentsreact`. Prism is a component kit. Its reference
build is React (`packages/react/src/<Name>.tsx`); `packages/html` is the framework-free build:
copy-ready markup ("recipes") plus dependency-free ES modules that supply the behaviour. A motion
group of fifteen animated components now exists in React only. You are bringing ONE family of it
(named in your task) to `packages/html`. The Astro and custom-element builds will be built on
what you write, so the markup contract must be exact and documented.

Read first:
1. How the html build works: `packages/html/src/ready.js` (`each`, `emit`), one existing module
   such as `packages/html/src/navigation.js` with `navigation-2.js`, its recipes
   `packages/html/recipes/navigation.html` (the `<!-- pz:Name ... -->` comment format) and its
   demo `packages/html/demo/navigation.html`. Also `packages/html/src/motion-shared.js`
   (`prefersReducedMotion`, `watchOnScreen`), written for you; do not edit it.
2. The source of truth for your family: the React components `packages/react/src/<Name>.tsx`,
   their hooks in `packages/react/src/motion/*.ts`, and the styles
   `packages/react/src/styles/motion-<family>*.css`, which are already part of the shared
   stylesheet. You add no CSS. The React showcase renders them at
   http://localhost:3210/prism#motion-<family>; copy the rendered markup from there.

## What to build

- `packages/html/recipes/motion-<family>.html`: one block per component,
  `<!-- pz:Name` + a comment + `-->` markup `<!-- /pz:Name -->`. The markup is exactly what React
  renders on the server (classes, `data-*`, ARIA, custom properties), with realistic content. The
  comment says what to change, which attributes configure it (`data-pz-*` for what React takes as
  props: variant, delay, interval, strength...), which events fire, and which functions exist.
- `packages/html/src/motion-<family>.js` (split into `motion-<family>-2.js` if over 300 lines,
  imported by the first): `export function init(root)` that wires every component of the family
  under `root` through `each(root, selector, setup)`, plus exported functions for anything React
  does through changing props or an imperative handle (for example `burst(element)`,
  `setOdometerValue(element, value)`, `setCarouselIndex(element, index)`), with JSDoc. Port the
  React behaviour exactly, including reduced-motion guards, focus moves and edge cases.
- Events: bubbling `pz:<name>` with `detail`, via `emit`, where React has a callback
  (`onValueChange` -> `pz:valuechange` with `{ value }`; pause state -> `pz:pausedchange` with
  `{ isPaused }`; active step -> `pz:activechange` with `{ id, index }`; flip -> `pz:flippedchange`
  with `{ isFlipped }`).
- `packages/html/demo/motion-<family>.html`: every component once, like the other demo pages
  (same head; loads `../prism.css` and, as a module, `../src/motion-<family>.js` and calls its
  `init(document)`, because the shared index does not include motion yet).

## Rules

- Content never depends on script: the recipe markup is fully visible and readable as written. A
  hidden-until-revealed state is only applied by your script after it runs.
- Under `prefers-reduced-motion: reduce` everything shows its final state at once: guard every
  script-started movement with `prefersReducedMotion()`.
- Loops that run longer than 5 seconds can be paused and stop off-screen and when the tab is
  hidden (`watchOnScreen`).
- Only transform, opacity, filter and custom properties animate; pointer effects write custom
  properties inside `requestAnimationFrame`.
- `init` is called again when markup is added; `each` already prevents double wiring. Nothing
  leaks if an element is removed from the page: use listeners on the element itself, and for
  document/window listeners or timers stop them when the element is no longer connected.
- Never build markup from data with `innerHTML`; create elements and set `textContent`.
- Code style: ES modules, 2-space indent, double quotes, trailing commas, files under 300 lines,
  functions under 40 lines, max 3 parameters, no magic numbers (named constants), no nested
  ternaries, no dead code, JSDoc on exported functions. No dependencies.
- Touch only your four kinds of files above. Do not edit `packages/html/src/index.js`,
  `motion-shared.js`, `ready.js`, any CSS, or anything under `packages/react`. If the React
  component or a shared file is wrong, report it.
- No git commands that change anything; no `rm -rf`; do not start or stop servers. Delete any log
  files your browser tool writes into the repository.

## Verify before you report

The plain HTML server is at http://localhost:3220/html/demo/motion-<family>.html (it serves
files as they are; fetch with a cache-busting query when re-checking). In a browser you can drive
(a tab of your own; close it afterwards): no console errors; each component looks and behaves
like the React one at http://localhost:3210/prism#motion-<family>; each interactive component
responds to a real click and its keyboard keys and fires its event; with the module script
removed or blocked the page still shows all content; no horizontal scroll at 375px. If your
browser tool can emulate `prefers-reduced-motion: reduce`, confirm nothing moves; otherwise reason
from the code and say so. Run `npx eslint packages/html`.

## Final message (this is all the orchestrator sees)

Under 250 words: files with line counts; per component, the root selector your `init` matches,
its `data-pz-*` attributes, events and exported functions; what you verified and how, and what
you could not; every deviation from React; problems found in shared files or React. No code.
