# Brief: Prism Vue components, one component group

Repo: `/Users/nirwolff/AI Development/componentsreact`. Prism is a component kit whose reference
implementation is React (`packages/react/src/<Name>.tsx`, styles in `packages/react/src/styles`).
You are porting ONE group (named in your task) to native Vue 3 in `packages/vue`. Vue is 3.5.46.

## What a Vue component is here

`packages/vue/src/<Name>.vue`, same PascalCase name as the React component: a single-file
component with `<script setup lang="ts">` that renders the same markup and classes as the React
one and implements the same behaviour with Vue reactivity. It does NOT use the plain HTML
behaviour modules in `packages/html/src` (they rewrite the DOM and would fight Vue). No new CSS:
the one stylesheet already styles the `pz-*` classes. No `<style>` blocks.

Read first, in this order:

1. The pilot, which is the pattern to copy: `packages/vue/src/Tabs.vue`, `Button.vue`,
   `PrismScope.vue`, `src/lib/url.ts`, `src/lib/heading.ts`, `src/types/navigation.ts`, and the
   demo `packages/vue/demo/src/pages/pilot.vue` with `demo/src/App.vue`.
2. `packages/react/src/<Name>.tsx` for each of your components: this is the source of truth for
   markup, props, defaults, keyboard handling, focus management and ARIA. Port all of it.
3. `packages/html/recipes/<group>.html` as a second view of the exact rendered markup.

## Rules

- Props mirror the React props: same names, defaults and data shapes, with the React JSDoc
  carried over. `className` is dropped (Vue's `class` falls through to the single root element;
  keep one root element so attributes and listeners fall through, as Button does).
- Controlled state: React's `value` + `defaultValue` + `onValueChange` becomes an optional
  `v-model` (`defineModel`) plus a `defaultValue` prop for uncontrolled use, exactly as Tabs does:
  the component works with or without `v-model` bound. Secondary pairs use named models
  (`v-model:open`, `v-model:page`).
- Other callbacks become emits in camelCase without the `on` prefix (`onSelect` -> `select`,
  `onDismiss` -> `dismiss`), declared with typed `defineEmits`.
- React props that are nodes become slots: `children` is the default slot; a named node prop is a
  named slot in kebab-case (`primaryAction` -> `#primary-action`). Use `$slots.name` / `useSlots()`
  to leave out wrappers for empty slots. Where React accepts `string | ReactNode`, keep the
  string prop and add the same-named slot, which wins.
- Lists of items with rich content: item data stays in the array prop, and each item's rich
  content is the slot named after the item's `id`, receiving `{ item }` (see Tabs). Derive DOM ids
  from the item's index, not its `id`.
- Function props that turn data into text (`format`, cell renderers returning strings) stay props.
- Types callers need (`TabItem`, `DataTableColumn`...) are exported from
  `packages/vue/src/types/<group>.ts` (navigation's exists; add to it).
- Ids come from `useId()`. Heading tags come from `headingTag()` with `<component :is>`.
- Every `href` that comes from a prop goes through `safeHref()`. Never use `v-html`.
- Must be safe under server rendering (Nuxt): no `window`, `document`, `localStorage`,
  `ResizeObserver` or element measurement outside `onMounted` / event handlers; no ids from
  `Math.random()`; markup on the server must match the first client render.
- Shared logic goes in `packages/vue/src/composables/<name>.ts` (for example a port of React's
  `useModal`), named `use...`. Pure helpers shared inside your group go in
  `packages/vue/src/lib/<group>-<topic>.ts`. Check whether another group already wrote the
  composable you need before writing one (list the folder), but never edit a file you did not
  create; if two groups need the same thing, keep your own copy and say so in your report.
- Accessibility must match React exactly: roles, aria-*, labels, heading levels, focus moves,
  keyboard handling, `prefers-reduced-motion` behaviour done in script. Clean up every listener,
  observer and timer in `onBeforeUnmount`.
- Code style: TypeScript strict, 2-space indent, double quotes, trailing commas, files under 300
  lines, functions under 40 lines, max 3 parameters, no magic numbers (named constants), no
  nested ternaries, no dead code, no `any`. No new dependencies.
- Touch only: `packages/vue/src/<Name>.vue` for your components, `packages/vue/src/types/<group>.ts`,
  `packages/vue/src/composables/*` and `packages/vue/src/lib/<group>-*.ts` that you create,
  `packages/vue/demo/src/pages/<group>.vue`, `packages/vue/docs/<group>.md`. The pilot files and
  `src/lib/{url,heading}.ts` are shared: do not edit them (your task says if a pilot component is
  yours to finish). If a shared file is wrong or lacks something, report it.
- Do not run git commands that change anything. Do not use `rm -rf`. Do not run `vite build` or
  `npm run build` (the output folder is shared). Do not start or stop any server.

## Deliverables

1. One `.vue` file per component of the group.
2. `packages/vue/demo/src/pages/<group>.vue`: every component once with realistic content (reuse
   the content of `app/prism/demos/` and `packages/html/demo/<group>.html`), one
   `<section><h2>Name</h2>...</section>` per component like the pilot page, with state shown on
   the page where it helps verification (current v-model value, last event).
3. `packages/vue/docs/<group>.md`: for each component a ``## `<Name>` `` heading, a minimal
   copy-ready example, a props table (name, type, default, meaning), then v-model, emits (name
   and payload), slots, and anything that differs from React. Short.

## Verify before you report

A dev server is already running at http://localhost:3240; your page is
`http://localhost:3240/#/<group>` (pages load lazily, so other builders' pages do not break yours).
The plain HTML reference is `http://localhost:3220/html/demo/<group>.html`.

- `npx vue-tsc --noEmit -p packages/vue/demo/tsconfig.json`, read only the results for your
  files, and fix every error in them.
- In the built-in Browser pane, in a tab of your own that you close afterwards: no console errors
  or Vue warnings; compare each component's rendered HTML with the plain HTML demo (same elements,
  classes, attributes, roles; ids differ) and its look; each interactive component responds to a
  real click and to its keyboard keys, updates its `v-model` and fires its emits; changing a prop
  from the demo re-renders correctly.
- Server rendering: write a small throwaway Node script in a scratch folder outside the repository; this brief
  lives in, named `ssr-<group>.mjs`, that uses `createServer({ root: "packages/vue/demo",
  server: { middlewareMode: true }, appType: "custom" })` from `vite`, `ssrLoadModule` on your
  demo page and `renderToString` from `vue/server-renderer`, and confirm it renders without
  throwing and without warnings. Report the result; if you cannot make it run, say so.
- Try one hostile input: text containing `<img src=x onerror=alert(1)>` in a label and in list
  data must render as text, and a `javascript:` href must be refused.

## Final message (this is all the orchestrator sees)

Under 250 words: files written with line counts; what you verified and how (what you actually
ran, with counts) and what you could not verify; every deviation from the React API or markup;
any composable you duplicated; any problem found in the shared files. No code.
