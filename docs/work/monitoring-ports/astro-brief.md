# Brief: Prism Astro components, one component group

Repo: `/Users/nirwolff/AI Development/componentsreact`. Prism is a component kit that exists as
React (`packages/react/src/<Name>.tsx`), as plain HTML (`packages/html`: markup recipes in
`recipes/<group>.html`, behaviour modules in `src/<group>*.js`) and as custom elements. You are
building the Astro form in `packages/astro`, for ONE group (named in your task). Astro is 7.4.13,
newer than you may know; trust what the working pilot files do over what you remember.

## What an Astro component is here

`packages/astro/src/<Name>.astro`, same PascalCase name as the React component. It renders, on
the server, exactly the markup of the matching recipe block (`<!-- pz:Name ... -->` in
`packages/html/recipes/<group>.html`). Components with behaviour add one script tag that loads
the existing behaviour module. No new CSS, no reimplemented behaviour, no client framework.

Read first, in this order:

1. The pilot, which is the pattern to copy: `packages/astro/src/Tabs.astro`, `Button.astro`,
   `PrismScope.astro`, `src/lib/uid.ts`, `src/lib/url.ts`, `src/lib/heading.ts`,
   `src/behaviour/<group>.ts`, and the demo `packages/astro/demo/src/pages/pilot.astro` with
   `demo/src/layouts/Page.astro`.
2. `packages/html/recipes/<group>.html` (the markup and its comment for every component).
3. `packages/react/src/<Name>.tsx` for each component (prop names, defaults, types, logic).
4. `packages/html/src/<group>*.js` (what the behaviour expects in the markup; events; helpers).

## Rules

- Props mirror the React props: same names, defaults and data shapes, declared as
  `interface Props` in the frontmatter with a JSDoc line on anything not obvious. Export the item
  types a caller needs (`export interface TabItem`). `className` becomes `class`.
- React props that are nodes become slots: `children` is the default slot; a named node prop
  becomes a named slot in kebab-case (`primaryAction` -> `<slot name="primary-action" />`). Use
  `Astro.slots.has("name")` to leave out wrappers for empty slots.
- Lists of items with rich content: item data stays in the array prop, and each item's rich
  content is the slot named after the item's `id` (see Tabs). Do not invent child components
  that need to talk to a parent; Astro has no context.
- Function props: formatters and render helpers (`format`, `formatScore`, custom cell text) are
  fine, they run on the server. Event callbacks (`onValueChange`, `onSelect`...) do not exist:
  the behaviour fires the bubbling `pz:<name>` event documented in the recipe. Say which in the
  component's JSDoc. `value` + callback pairs become a `defaultValue` style initial prop only.
- State is the initial render only. Runtime changes are the caller's job through the exported
  functions of `packages/html/src/<group>*.js` (e.g. `setTab`). Mention the function in JSDoc.
- Interactive components end with `<script>import "./behaviour/<group>";</script>` (exactly one
  script, that import only). Static components have no script at all.
- Ids: generate with `uid()`; callers never pass ids for internal wiring. Exception: where a
  caller must target the element from outside (dialog and drawer triggers use
  `data-pz-dialog-open="<id>"`), accept an optional `id` prop and fall back to `uid()`.
- Every `href` that comes from a prop goes through `safeHref()`. Heading tags come from
  `headingTag()` with the same default level as React.
- Text is rendered with `{expression}` so Astro escapes it. `set:html` is allowed only for a
  string produced by an html-module helper that escapes its inputs (check the helper's source and
  say so in a comment), never for a prop.
- Geometry and formatting (charts, rings, heatmap, number formats): import the pure helper from
  `packages/html/src/<group>*.js` into the frontmatter when it does not touch `document` or
  `window` at import time or in that function; otherwise port the few lines from the React
  component into `packages/astro/src/lib/<group>-<topic>.ts`. Never duplicate what you can import.
- Accessibility must match the recipe exactly: roles, aria-*, labels, heading levels. Labels that
  are required in React are required props here. A missing required prop is a type error; do not
  add runtime checks for it.
- Pass-through: where the React component spreads native attributes onto a native element
  (inputs: `name`, `required`, `disabled`, `placeholder`, `autocomplete`...), type the props with
  `HTMLAttributes<"input">` from `astro/types` and spread the rest, as Button does.
- Code style: TypeScript strict, 2-space indent, double quotes, trailing commas, files under 300
  lines, functions under 40 lines, no magic numbers (named constants), no nested ternaries, no
  dead code, no `any`. No new dependencies.
- Touch only: `packages/astro/src/<Name>.astro` for your components,
  `packages/astro/src/lib/<group>-*.ts`, `packages/astro/demo/src/pages/<group>.astro`,
  `packages/astro/docs/<group>.md`. The pilot files and `src/lib/{uid,url,heading}.ts`,
  `src/behaviour/*` are shared: do not edit them (your task says if one of the pilot components
  is yours to finish). If a shared file or an html module is wrong or lacks something, report it.
- Do not run git commands that change anything. Do not use `rm -rf`. Do not run `astro build`
  (other builders' unfinished pages share the output folder). Do not start or stop any server.

## Deliverables

1. One `.astro` file per component of the group.
2. `packages/astro/demo/src/pages/<group>.astro`: every component once with realistic content
   (reuse the content of `packages/html/demo/<group>.html`), using the `Page` layout, one
   `<section><h2>Name</h2>...</section>` per component, like the pilot page.
3. `packages/astro/docs/<group>.md`: for each component a ``## `<Name>` `` heading, a minimal
   copy-ready example, a props table (name, type, default, meaning), then slots, events (name and
   detail), runtime functions, and anything that differs from React. Short.

## Verify before you report

A dev server is already running at http://localhost:3230 (it compiles each page on request, so
other builders' pages do not affect yours). Your page: `http://localhost:3230/<group>`. The plain
HTML reference is `http://localhost:3220/html/demo/<group>.html`.

- `curl -s http://localhost:3230/<group>` returns the page with no error overlay; compare each
  component's HTML with its recipe (same elements, classes, attributes, roles; ids differ).
- In the built-in Browser pane, in a tab of your own that you close afterwards: no console
  errors; it looks like the plain HTML demo; each interactive component responds to a real click
  or keypress and fires its event.
- `npx astro check --root packages/astro/demo` and read only the results for your files; fix
  every error and warning in them.
- Try one hostile input: text containing `<img src=x onerror=alert(1)>` in a label and in list
  data must render as text, and a `javascript:` href must fail the page.

## Final message (this is all the orchestrator sees)

Under 250 words: files written with line counts; what you verified and how (what you actually
ran, with counts) and what you could not verify; every deviation from the recipe or from the
React API; any problem found in the shared files or the html modules. No code.
