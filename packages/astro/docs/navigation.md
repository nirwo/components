# Navigation

Eight components. Import each from `@prism/astro/<Name>.astro` and render it inside `PrismScope`.
Runtime functions come from `@prism/html` (`packages/html/src/navigation.js`): `setTab`, `setPage`,
`setStep`. Events bubble, so you can listen on the component's root element or any ancestor.
Every `href` must be http, https, mailto, tel or relative; anything else stops the build.

## `<Tabs>`

```astro
<Tabs label="Episode 48" items={[{ id: "notes", label: "Show notes" }, { id: "guests", label: "Guests" }]}>
  <p slot="notes">Amara explains how a small studio ships a weekly show.</p>
  <ul slot="guests"><li>Amara Okafor</li></ul>
</Tabs>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the tab list. |
| `items` | `TabItem[]` (`{ id, label, isDisabled? }`) | required | The tabs, in order. |
| `defaultValue` | `string` | first enabled tab | Id of the tab selected at first. |
| `class` | `string` | | Extra class on the root. |

- Slots: one per item, named after the item's `id`, holding that tab's panel.
- Event: `pz:valuechange` on `.pz-tabs`, detail `{ value }` (the tab id).
- Runtime: `setTab(tabsElement, id)`. It does not fire the event.
- Differs from React: no `value` or `onValueChange`; `content` moves from the item to a slot.

## `<SiteNav>`

```astro
<SiteNav links={[{ label: "Episodes", href: "/episodes", isCurrent: true }, { label: "Plans", href: "/plans" }]}>
  <a slot="brand" href="/">Tideline</a>
  <Fragment slot="actions"><Button variant="quiet">Sign in</Button></Fragment>
</SiteNav>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `links` | `SiteNavLink[]` (`{ label, href, isCurrent? }`) | required | Links in the bar. `isCurrent` sets `aria-current="page"`. |
| `label` | `string` | `"Main"` | Accessible name for the link landmark. |
| `menuLabel` | `string` | `"Menu"` | Text on the button shown when the header is narrow. |
| `class` | `string` | | Extra class on the root. |

- Slots: `brand` (logo or site name), `actions` (buttons at the end; its wrapper is left out when empty).
- Events: none. Runtime functions: none.
- Differs from React: `brand` and `actions` are slots, not props.

## `<Accordion>`

```astro
<Accordion isSingleOpen items={[{ id: "hours", title: "How many hours can I upload?", isDefaultOpen: true }]}>
  <p slot="hours">Starter includes 10 hours.</p>
</Accordion>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `AccordionItem[]` (`{ id, title, isDefaultOpen? }`) | required | The sections, in order. |
| `isSingleOpen` | `boolean` | `false` | Opening one section closes the others. |
| `class` | `string` | | Extra class on the root. |

- Slots: one per item, named after the item's `id`, holding that section's body.
- Events: none from Prism. Listen for the native `toggle` event on a `<details>`. No script is loaded.
- Differs from React: `content` moves from the item to a slot.

## `<Breadcrumbs>`

```astro
<Breadcrumbs items={[{ label: "Shows", href: "/shows" }, { label: "Episode 48" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItem[]` (`{ label, href? }`) | required | Trail from the top down. The last item is the current page and is never a link. |
| `label` | `string` | `"Breadcrumb"` | Accessible name for the landmark. |
| `class` | `string` | | Extra class on the root. |

- Slots, events, runtime functions: none. No script is loaded. Same API as React.

## `<Pagination>`

```astro
<Pagination label="Episode pages" count={24} defaultValue={7} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `count` | `number` | required | Total number of pages. Below 1, nothing is rendered. |
| `defaultValue` | `number` | `1` | Page shown at first, from 1. Clamped to the available pages. |
| `siblingCount` | `number` | `1` | Pages shown on each side of the current one. |
| `label` | `string` | `"Pagination"` | Accessible name for the landmark. |
| `class` | `string` | | Extra class on the root. |

- Event: `pz:valuechange` on `.pz-pagination`, detail `{ value }` (the page number, from 1).
- Runtime: `setPage(paginationElement, page)`. It does not fire the event.
- The pages are buttons, as in React and the recipe; there is no `href` support. To change the
  URL, listen for the event and navigate (for example `location.search = "?page=" + value`).
- Differs from React: no `value` or `onValueChange`.

## `<Stepper>`

```astro
<Stepper label="Publish an episode" value="edit" steps={[{ id: "record", label: "Record" }, { id: "edit", label: "Edit", description: "Cut and level" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the flow. |
| `steps` | `StepperStep[]` (`{ id, label, description? }`) | required | Steps in the order the user completes them. |
| `value` | `string` | required | Id of the step in progress at first. Steps before it count as done. |
| `isSelectable` | `boolean` | `false` | Makes each step a button that reports its id. |
| `class` | `string` | | Extra class on the root. |

- Event (only with `isSelectable`): `pz:select` on `.pz-stepper`, detail `{ value, index }`.
  A click changes nothing until you call `setStep`.
- Runtime: `setStep(stepperElement, id)` repaints every step.
- Differs from React: `isSelectable` stands in for passing `onStepSelect`.

## `<Menu>`

```astro
<Menu label="Episode actions" items={[{ id: "rename", label: "Rename episode" }, { id: "delete", label: "Delete episode", isDanger: true }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Text on the button that opens the menu. |
| `items` | `MenuItem[]` (`{ id, label, isDisabled?, isDanger? }`) | required | The actions, in order. |
| `class` | `string` | | Extra class on the root. |

- Event: `pz:select` on `.pz-menu`, detail `{ value }` (the item id). Disabled items do not fire it.
- Runtime functions: none. The list is a native popover: `showPopover()` and `hidePopover()` work on `.pz-menu__list`.
- Differs from React: no `onSelect`.

## `<Tooltip>`

```astro
<Tooltip side="bottom" content="Copies a private link that works for 7 days.">
  <Button variant="quiet">Share preview</Button>
</Tooltip>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | generated | Id of the bubble. |
| `content` | `string` | required | Short plain-text description of the control. |
| `side` | `"top" \| "bottom"` | `"top"` | Which side of the control the bubble sits on. |
| `class` | `string` | | Extra class on the root. |

- Slot: default, one focusable control.
- Events: none. Runtime functions: none.
- The behaviour adds `aria-describedby` to the control when the page's script runs.


## Sidebar

Collapsible workspace navigation rail. Emits `pz:collapse` (`{ collapsed }`) when toggled.

- **Props:** `sections: SidebarSection[]`, `defaultCollapsed?: boolean`, `isCollapsible?: boolean`, `label?: string`
- **Slots:** `header`, `footer`
