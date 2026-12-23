# Prism as custom elements (`<pz-*>` tags)

Use this where markup is written by hand or by a framework other than React: Vue, Svelte, Angular,
Astro, htmx, server templates, a CMS. Each component is one tag (`<pz-tabs>`, `<pz-hero>`) that
writes the Prism markup into the page itself and wires its own behaviour. Compared with the plain
HTML build (`references/html.md`) there is far less markup to copy and no ids to keep unique;
choose plain HTML instead when the page must work before any script loads.

## Set up

```bash
mkdir -p <project>/assets/prism/html <project>/assets/prism/elements
cp <kit>/prebuilt/prism.css <project>/assets/prism/prism.css
cp -R <kit>/packages/html/src <project>/assets/prism/html/src
cp -R <kit>/packages/elements/src <project>/assets/prism/elements/src
```

These create a folder in the project and copy files into it; nothing from the kit is run. To refresh a copy after the kit changes,
delete the folder and copy again.

This writes one flattened `prism.css` plus `elements/src/` and `html/src/` (the elements reuse
the plain HTML behaviours, so keep both folders together). Then in every page:

```html
<html lang="en" style="color-scheme: light dark">
<head>
  <link rel="stylesheet" href="/assets/prism/prism.css">
  <script type="module" src="/assets/prism/elements/src/index.js"></script>
</head>
<body>
  <pz-scope hue="200" style="background: var(--pz-ground); min-block-size: 100dvh">
    <pz-hero heading-level="1" headline="Edit a podcast in the time it takes to listen to it"
      lede="Tideline cuts silences, levels voices and writes the show notes.">
      <pz-button slot="primary-action">Start a free show</pz-button>
      <pz-button slot="secondary-action" variant="quiet">Hear a sample</pz-button>
    </pz-hero>
  </pz-scope>
```

- `<pz-scope>` is the scope (the React `PrismScope`); `class="pz"` on any element works too.
  Tokens exist only inside one. Everything in SKILL.md sections 2 and 3 applies unchanged.
- `index.js` registers all 106 tags. To load less, import group files instead:
  `elements/src/core.js`, `navigation.js`, `forms.js`, `overlays.js`, `display.js`, `widgets.js`,
  `sections.js`, `monitoring.js`, `motion-entrance.js`, `motion-light.js`, `motion-scroll.js`.
- Put the script in `<head>`. Until it runs, the tags show their raw children.
- With a bundler (Vite, SvelteKit, Nuxt) import the same file from the app's entry instead of
  using a script tag. In Vue, tell the compiler the tags are custom elements:
  `compilerOptions: { isCustomElement: (tag) => tag.startsWith("pz-") }`.

## Find the tag for a component

The tag is `pz-` plus the React name in kebab-case: `PricingTable` is `<pz-pricing-table>`,
`Switch` is `<pz-switch>`. Every tag is documented in the repository at
`<kit>/packages/elements/docs/<group>.md` (`<kit>` is the kit's repository; see "Find the kit" in SKILL.md), under a
heading such as ``## `<pz-tabs>` ``: a copy-ready example, its attributes, children and events.
Find one with `grep -n -A30 '^## .<pz-tabs>' <kit>/packages/elements/docs/*.md`. Groups match the table
in SKILL.md. Read the entry before using a tag; a working page per group is in
`<kit>/packages/elements/demo/`, and `demo/index.html` mixes groups in one page.

## How every tag works

- **Attributes mirror the React props**, in kebab-case: `headingLevel` is `heading-level`. The
  same names work as camelCase properties from script (`element.headingLevel = 1`).
- **Booleans** are true when the attribute is present. The few that default to true are switched
  off with the string `"false"` (for example `is-dismissible="false"`); the docs say which.
- **Lists of data** (rows, plans, series) are JSON props. Three ways to supply one, best first for
  anything long:

  ```html
  <pz-data-table caption="Episodes">
    <script type="application/json" data-prop="columns">[{ "id": "title", "header": "Title" }]</script>
    <script type="application/json" data-prop="rows">[{ "id": "48", "title": "Shipping weekly" }]</script>
  </pz-data-table>
  ```

  or `element.rows = [...]` from script, or a JSON string in the attribute. Setting the property
  again re-renders. Function props (formatters, custom cells) can only be set from script.
- **Rich content is written as children.** Named parts use `slot="..."`
  (`<pz-button slot="primary-action">`). Lists of rich items use child tags that only carry data,
  such as `<pz-tab label="Notes">...</pz-tab>` inside `<pz-tabs>`.
- **Events** are the plain HTML build's `pz:<name>` events (table in `references/html.md`). They
  bubble, so listen on the tag: `tabs.addEventListener("pz:valuechange", (event) => ...)`. The names
  contain a colon, and template shorthand for that differs between frameworks and was not tested
  here; `addEventListener` on a reference to the tag always works.
- **Functions** such as `toast()` are exported from `elements/src/index.js`, with everything else
  listed in `references/html.md`.
- **Forms.** The tags render real inputs into the page, so they submit with an enclosing `<form>`
  and work with `FormData`; give them a `name`.
- **Styling.** A tag has no box of its own (`display: contents`); it only holds the rendered
  `pz-*` markup. Do not put layout styles or classes on a `<pz-*>` tag other than `<pz-scope>`;
  wrap it in an element instead.

## Differences from the React kit

- A component changes itself and then fires its event. There is no controlled mode: setting
  `value` moves it, but user input still changes it afterwards.
- A missing required label logs a `console.error` naming the tag and attribute, and the tag
  renders nothing. Check the console when a tag shows up empty.
- Changing a JSON prop or most attributes re-renders the tag, which resets transient state inside
  it (an open accordion item, files chosen in a file drop). Keyboard focus and typed values are kept. Attributes backed by a setter (`value`,
  `page`, `open`, `strength` and similar) apply in place.
- Children must be in place when the tag is added to the page. Appending children to an already
  rendered tag does nothing.
- `className` and arbitrary extra attributes are not forwarded to the inner markup.
- Link targets (`href` in attributes and JSON) must be http, https, mailto, tel or relative.
  Anything else, such as a `javascript:` URL, is refused with a console error.
- Do not copy a rendered tag (`cloneNode`, or saving a live page's markup). The copy cannot
  re-render and shares generated ids with the original, which breaks labels and dialog triggers.
  Copy the authored markup instead.
- Checked in Chrome only. Real screen-reader use, Firefox and Safari were not checked.
