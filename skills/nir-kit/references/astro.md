# Prism for Astro

Use this in an Astro project. Each component is a `.astro` file that renders the Prism markup on
the server, so the page is complete before any script runs. Static components (hero, cards,
charts, footer) ship no JavaScript at all; interactive ones (tabs, menu, drawer) load a small
behaviour script once per page. Prefer this over the custom elements and the React components in
Astro, unless the project already uses React islands for its UI.

## Set up

```bash
mkdir -p <project>/src/prism/html <project>/src/prism/astro
cp <kit>/prebuilt/prism.css <project>/src/prism/prism.css
cp -R <kit>/packages/html/src <project>/src/prism/html/src
cp -R <kit>/packages/astro/src <project>/src/prism/astro/src
```

These create a folder in the project and copy files into it; nothing from the kit is run. To refresh a copy after the kit changes,
delete the folder and copy again.

This writes one flattened `prism.css` plus `astro/src/` (the components) and `html/src/` (the
behaviours they load; keep both folders together). Import the stylesheet once, in the site's
layout, and wrap the page in a scope:

```astro
---
import "../prism/prism.css";
import PrismScope from "../prism/astro/src/PrismScope.astro";
---

<html lang="en" style="color-scheme: light dark">
  <body style="margin: 0">
    <PrismScope hue={200} style="background: var(--pz-ground); min-block-size: 100dvh">
      <slot />
    </PrismScope>
  </body>
</html>
```

Then use components in any page:

```astro
---
import Button from "../prism/astro/src/Button.astro";
import Hero from "../prism/astro/src/Hero.astro";
---

<Hero headingLevel={1} headline="Edit a podcast in the time it takes to listen to it"
  lede="Tideline cuts silences, levels voices and writes the show notes.">
  <Button slot="primary-action" href="/start">Start a free show</Button>
  <Button slot="secondary-action" variant="quiet">Hear a sample</Button>
</Hero>
```

- Built and checked on Astro 7.4 only; earlier versions were not tried. Needs TypeScript's
  `allowJs`, which Astro's own tsconfig presets already set.
- Everything in SKILL.md sections 2 and 3 (hue, spark, tokens, page shell, heading levels) applies
  unchanged. `Button` with `href` renders the link-styled-as-button, so no `pz-` class is needed.
- If the project has a PostCSS config that Vite cannot load (for example one written for
  Next.js), the build fails on `prism.css`. Give Astro its own:
  `vite: { css: { postcss: { plugins: [] } } }` in `astro.config.mjs`.

## Find a component

File names match the React names: `PricingTable` is `astro/src/PricingTable.astro`, `Switch` and
`Checkbox` are their own files, as is `BentoCell`. Each one is documented in the repository at
`<kit>/packages/astro/docs/<group>.md` (`<kit>` is the kit's repository; see "Find the kit" in SKILL.md), under a
heading such as ``## `<Tabs>` ``: a copy-ready example, props, slots, events and runtime functions.
Find one with `grep -n -A30 '^## .<Tabs>' <kit>/packages/astro/docs/*.md`. Groups match the table in
SKILL.md. Read the entry before using a component; a working page per group is in
`<kit>/packages/astro/demo/src/pages/`.

The docs write imports as `@prism/astro/Hero.astro` and `@prism/html`. Those names only resolve
inside the kit's own repository. In a project, use the copied paths:
`<prism>/astro/src/Hero.astro` and `<prism>/html/src/<group>.js`.

## How the components differ from React

- **Props** have the React names and shapes. `className` is `class`. Required labels are required
  props, so a missing one is a type error from `astro check`.
- **Content is slots.** A React prop that took an element is a named slot in kebab-case:
  `primaryAction` is `slot="primary-action"`. Children are the default slot.
- **Text slots take inline content only.** Where the docs say a prop is "text or slot" (`lede`,
  `note`, `description`, `body`), the component wraps the slot in a `<p>`. Put text, links and
  emphasis in it, never a `<p>`, `<div>` or list, which the browser would move out of the wrapper.
- **Rich content per list item** goes in the slot named after the item's `id`:

  ```astro
  <Tabs label="Episode" items={[{ id: "notes", label: "Notes" }, { id: "guests", label: "Guests" }]}>
    <p slot="notes">Amara explains the weekly schedule.</p>
    <ul slot="guests"><li>Amara Okafor</li></ul>
  </Tabs>
  ```

  Item ids must therefore be unique within the component and usable as slot names.
- **No callbacks.** `onValueChange`, `onSelect` and the rest do not exist, because the component
  only runs on the server. The behaviour fires the same bubbling `pz:<name>` events as the plain
  HTML build (table in `references/html.md`). Listen in a script in the page:

  ```astro
  <script>
    document.addEventListener("pz:valuechange", (event) => {
      if (event instanceof CustomEvent) console.log(event.target, event.detail.value);
    });
  </script>
  ```

- **State is the first render.** `value` + callback pairs became a `defaultValue` style prop. To
  change something later, call the function from the behaviour module, for example
  `import { setTab } from "<prism>/html/src/navigation.js"`. The functions are listed in
  `references/html.md`.
- **Toasts** are `toast({ title, tone })`, imported from `<prism>/html/src/overlays.js` in a page
  script. There is no provider.
- **Formatters still work.** Function props that turn data into text (`format`, cell text) run on
  the server. The exceptions are documented per component: where the browser re-renders a number
  (live counter, revenue card, slider), the prop is a locale and format description instead.
- **Link targets** from props must be http, https, mailto, tel or relative. Anything else, such as
  a `javascript:` URL from a CMS, stops the build with an error naming the URL.
- **Forms.** Inputs are real and submit with an enclosing `<form>`; set `name`. `OtpInput` and
  `TagInput` also take `name` and submit through a hidden input the behaviour keeps current.
- **View transitions.** Behaviours are written to wire again after each client-side navigation
  (`astro:page-load`), but this was not tested.

## Known gaps

- Checked in Chrome only, against the dev server and a static build. Firefox, Safari and screen
  readers were not checked, and server (SSR) output mode was not run.
- Astro prints a component's script tag next to its first use on the page. It did not disturb
  layout in any demo, but inside a custom grid that relies on `:last-child` or sibling selectors,
  wrap the component in a `<div>`.
- `PricingTable` has no function to switch billing period from script.
- Generated ids count up within one build or server process. A page stitched from two processes
  (a prerendered page plus a server island) can repeat an id; set an explicit `id` there where
  the component takes one.
- Bad numbers and unsafe values stop the build with a `Prism:` error instead of rendering
  something broken: a non-finite `value`, a `javascript:` link target, a CSS value containing `;`.
