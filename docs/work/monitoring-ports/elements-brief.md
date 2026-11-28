# Brief: Prism custom elements, one component group

Repo: `/Users/nirwolff/AI Development/componentsreact`. Prism is a component kit that exists as
React (`packages/react/src`) and as plain HTML (`packages/html`: markup recipes in
`recipes/<group>.html`, behaviour modules in `src/<group>*.js`). You are building the third
form: custom elements in `packages/elements`, for ONE group (named in your task).

## What an element is here

`<pz-tabs>`, `<pz-button>`, ... Each element renders the exact markup of the matching recipe
block (`<!-- pz:Name ... -->` in `packages/html/recipes/<group>.html`) into its own light DOM,
then lets the existing behaviour module wire it. No shadow DOM, no new CSS, no reimplemented
behaviour. Read first, in this order:

1. `packages/elements/src/base.js` (the whole file; it is the API you build on)
2. `packages/html/recipes/<group>.html` (the markup and its comment for every component)
3. `packages/html/src/<group>*.js` (exported setters, `init`, events fired)
4. `skills/prism-kit/references/api-<group>.md` (the React prop names and data shapes to mirror)

## Rules

- Tag name: `pz-` + kebab-case of the React component name (`PricingTable` -> `pz-pricing-table`,
  `PrismScope` -> `pz-scope`, `Switch` -> `pz-switch`).
- Subclass `PrismElement`, declare `static props`, implement `render()` with `el()` / `svg()`,
  set `static init` to the group's `init` imported by relative path
  (`import { init } from "../../html/src/<group>.js"`), and register with `define(tag, Class)`.
  Never import `../../html/src/index.js` (it auto-inits the whole page).
- Props mirror the React props: same names (camelCase property, kebab-case attribute), same
  defaults, same data shapes. Scalars are attributes. Lists of plain data (rows, plans, series)
  are `"json"` props: settable as a property, a JSON attribute, or a child
  `<script type="application/json" data-prop="rows">`. base.js handles all three.
- Rich content comes from children: the default slot via `this.slotted()`, named parts via
  `slot="actions"` children and `this.slotted("actions")`. Where a component is a list of rich
  items (tabs, accordion items, timeline entries), use data-carrier child tags read with
  `this.items("pz-tab")`; do NOT register carriers as custom elements, just read their
  attributes and move their child nodes into place.
- Build DOM only with `el`/`svg` and by moving authored nodes. Never assign innerHTML or
  insertAdjacentHTML with anything derived from attributes, props or text.
- Generate every id with `uid()`; authors never write ids for internal wiring.
- A prop that has a setter in the html module (`setTab`, `setPage`, `setMeter`, ...) is applied
  in `update(name)` by calling that setter and returning true. Other prop changes re-render
  (the default). Keep the element's own `value` style props in sync where cheap; do not build a
  second state system.
- Events: the html behaviours already fire bubbling `pz:<name>` events from inside the host, so
  listeners on the host receive them. Do not re-dispatch. Do not invent new event names.
- Host display is `contents` by default. Set `static display = "block"` only where the host must
  be a box itself (document why in one comment).
- Accessibility must match the recipe exactly (roles, aria-*, labels, heading levels through a
  `heading-level` attribute where React has `headingLevel`). Required labels stay required: if
  one is missing, `console.error` naming the tag and attribute, and render nothing.
- Code style: ES modules, 2-space indent, double quotes, trailing commas, files under 300 lines
  (split into `<group>-2.js`, `<group>-3.js`, imported from `<group>.js`, which is the group's
  entry), functions under 40 lines, max 3 parameters, no magic numbers (named constants), no
  nested ternaries, no dead code, JSDoc on each class saying what it is for. No dependencies.
- Touch only: `packages/elements/src/<group>*.js`, `packages/elements/demo/<group>.html`,
  `packages/elements/docs/<group>.md`. If base.js or an html module is wrong or missing
  something, do not edit it: work around it if trivial and report it in your final message.
- Do not run git commands that change anything. Do not use `rm -rf`.

## Deliverables

1. `packages/elements/src/<group>.js` (+ split files): every component of the group.
2. `packages/elements/demo/<group>.html`: every element once with realistic content (reuse the
   content of `packages/html/demo/<group>.html`). Template:

```html
<!doctype html>
<html lang="en" style="color-scheme: light dark">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prism elements: GROUP</title>
<link rel="stylesheet" href="../../html/prism.css">
<script type="module" src="../src/GROUP.js"></script></head>
<body class="pz" style="--pz-hue: 265; margin: 0; padding: 32px; background: var(--pz-ground)">
<main><h1>GROUP</h1> <section style="margin-block-end: 48px"><h2>Name</h2> ... </section></main>
```

3. `packages/elements/docs/<group>.md`: for each tag a `## <pz-name>` heading, a minimal
   copy-ready example, a table of attributes/properties (name, type, default, meaning), then
   children/slots, events (name and detail) and anything that differs from React. Short.

## Verify before you report

Serve `packages/` over HTTP on a port of your own choosing (not 3210 or 3220), e.g.
`python3 -m http.server <port> --directory packages`, run it in the background and stop it when
done. Demo URL: `http://localhost:<port>/elements/demo/<group>.html`; the plain HTML reference is
`/html/demo/<group>.html`. Check with headless Chrome (earlier helpers such as `cdp.mjs` exist in
a scratch folder outside the repository; this brief lives in; use or ignore them):

- no console errors or warnings on load;
- for each component, the rendered markup under the host matches the recipe structurally
  (same classes, attributes, roles; ids differ), and it looks like the plain HTML demo;
- each interactive component responds to a real click/keypress and fires its event;
- a JSON prop set from script after load re-renders; a setter-backed attribute change applies.

## Final message (this is all the orchestrator sees)

Under 250 words: files written with line counts; the tag list; what you verified and how
(commands/tools actually run, with counts), what you could not verify; every deviation from
the recipe or from the React API; any problem found in base.js or the html modules. No code.

Re-render safety: read a carrier's children with `contentOf(carrier)` from base.js, never `carrier.childNodes`
(the first render moves them out, and render() can run again).
