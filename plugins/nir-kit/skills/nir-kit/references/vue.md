# Prism for Vue

Use this in a Vue 3 project (Vite, Nuxt). The components are native single-file components with
`v-model`, emits and slots, written against Vue 3.5 and checked under server rendering. Prefer
them over the custom elements in Vue.

## Set up

```bash
mkdir -p <project>/src/prism
cp <kit>/prebuilt/prism.css <project>/src/prism/prism.css
cp -R <kit>/packages/vue/src <project>/src/prism/vue
```

These create a folder in the project and copy files into it; nothing from the kit is run. To refresh a copy after the kit changes,
delete the folder and copy again.

This writes one flattened `prism.css` and a `vue/` folder with the components (`vue/*.vue`),
their types, composables and an `index.ts`. Import the stylesheet once, in the app's entry:

```ts
import "./prism/prism.css";
```

Then wrap the UI in a scope and use components:

```vue
<script setup lang="ts">
import { ref } from "vue";

import { Button, Hero, PrismScope, Tabs } from "@/prism/vue";

const tab = ref("notes");
</script>

<template>
  <PrismScope :hue="200" style="background: var(--pz-ground); min-block-size: 100dvh">
    <Hero :heading-level="1" headline="Edit a podcast in the time it takes to listen to it"
      lede="Tideline cuts silences, levels voices and writes the show notes.">
      <template #primary-action><Button href="/start">Start a free show</Button></template>
    </Hero>
    <Tabs v-model="tab" label="Episode" :items="[{ id: 'notes', label: 'Notes' }, { id: 'guests', label: 'Guests' }]">
      <template #notes><p>Amara explains the weekly schedule.</p></template>
      <template #guests><p>Amara Okafor</p></template>
    </Tabs>
  </PrismScope>
</template>
```

- Requires Vue 3.5 or later (`useId`, `defineModel`) and a build that compiles TypeScript in
  single-file components, which Vite and Nuxt do. No other dependency.
- Importing from the `index.ts` is simplest; import a single file (`@/prism/vue/Tabs.vue`) to
  keep a page's bundle small. In Nuxt, put the folder under `components/` only if auto-import
  naming is wanted; otherwise import explicitly as above.
- Everything in SKILL.md sections 2 and 3 (hue, spark, tokens, page shell, heading levels)
  applies unchanged. `Button` with `href` renders the link styled as a button.
- If the project has a PostCSS config that Vite cannot load, give Vite an inline one:
  `css: { postcss: { plugins: [] } }` in `vite.config.ts`.

## Find a component

File names match the React names; `Switch`, `Checkbox` and `BentoCell` are their own files. Each
component is documented in the repository at `<kit>/packages/vue/docs/<group>.md` (`<kit>` is the kit's repository; see
"Find the kit" in SKILL.md), under a heading such as ``## `<Tabs>` ``: a copy-ready example,
props, `v-model`, emits and slots. Find one with
`grep -n -A30 '^## .<\?Tabs' <kit>/packages/vue/docs/*.md`. Groups match the table in SKILL.md. Read
the entry before using a component; a working page per group is in
`<kit>/packages/vue/demo/src/pages/`.

The docs name paths inside the kit's repository (`<kit>/packages/vue/src/Tabs.vue`,
`@prism/vue/composables/useToast`). In a project, use the copied folder instead:
`<prism>/vue/Tabs.vue`, and `useToast` from `<prism>/vue`.

## How the components differ from React

- **Props** have the React names, defaults and shapes; in templates write them in kebab-case
  (`heading-level`) or camelCase. There is no `className`: `class`, `style`, native attributes and
  listeners fall through to the root element.
- **Form fields forward attributes to the real control.** On fields whose root is a wrapper, `class`
  and `style` stay on the wrapper and everything else (`name`, `required`, `placeholder`,
  `@blur`) goes to the native input, so fields submit with a plain `<form>`.
- **State is `v-model`.** React's `value` + `onValueChange` is `v-model`; every stateful component
  also works with `v-model` left off, taking `default-value` for the start. Secondary state uses
  named models: `v-model:open` (Dialog, Drawer, CommandPalette), `v-model:sort` (DataTable),
  `v-model:billing` (PricingTable).
- **Other callbacks are emits** without the `on`: `@select`, `@dismiss`, `@send`, `@close`.
  Exception: `NewsletterForm` takes `onSubscribe` as a function prop returning a promise, because
  it awaits the result to show pending, success and failure.
- **Content is slots.** A React prop that took an element is a named slot in kebab-case
  (`primaryAction` is `#primary-action`); children are the default slot. Where a prop is text and
  also has a slot, the slot wins; several are wrapped in a `<p>`, so give them inline content.
- **Rich content per list item** is the slot named after the item's `id`, which receives
  `{ item }`. Item ids must be unique within the component.
- **Toasts** need one `<ToastProvider>` around the app; `useToast()` in `setup` returns the
  function to call. It throws a clear error when no provider is above.
- **Link targets** from props must be http, https, mailto, tel or relative. Anything else, such as
  a `javascript:` URL, is dropped with a console error and the link renders without `href`.

## Known gaps

- Checked in Chrome only, in a Vite app and through Vue's server renderer. Nuxt itself, Firefox,
  Safari and screen readers were not checked.
- There are no automated tests. The kit's maintainers check server rendering in the kit's own
  repository; a project using a copy has nothing to run.
- Some components render another component's markup inline instead of composing it (a widget's
  segmented control, a section's badge), so restyling one by wrapping it does not reach the other.
