# Prism elements: navigation

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/navigation.js"></script>
```

Every prop is a property (camelCase) and an attribute (kebab-case). `json` props also accept a
child `<script type="application/json" data-prop="name">`. Events bubble, so listen on the host.

## `<pz-site-nav>`

```html
<pz-site-nav brand="Tideline" links='[{"label":"Episodes","href":"/episodes","isCurrent":true},{"label":"Plans","href":"/plans"}]'>
  <button slot="actions" type="button" class="pz-btn" data-variant="primary" data-size="md">Start a show</button>
</pz-site-nav>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `brand` | string | none | Site name as plain text. Ignored when `slot="brand"` children exist. |
| `links` | json `{ label, href, isCurrent? }[]` | `[]` | Links in the bar. |
| `label` | string | `"Main"` | Accessible name of the link landmark. |
| `menu-label` / `menuLabel` | string | `"Menu"` | Text on the button shown when the header is narrow. |

Children: `slot="brand"` (logo or home link), `slot="actions"` (buttons at the end; the group is
left out when there are none). Events: none.
Differs from React: `brand` is an attribute or a slot instead of a node prop.

## `<pz-tabs>`

```html
<pz-tabs label="Episode 48">
  <pz-tab value="notes" label="Show notes">Notes go here.</pz-tab>
  <pz-tab value="guests" label="Guests"><ul><li>Amara Okafor</li></ul></pz-tab>
  <pz-tab value="clips" label="Clips" is-disabled>Locked.</pz-tab>
</pz-tabs>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the tab list. |
| `value` | string | none | Selected tab. Changing it switches in place. Follows the user's choice. |
| `default-value` / `defaultValue` | string | first enabled tab | Tab selected at first when `value` is unset. |

Children: one `<pz-tab>` per tab, with `value` (falls back to `label`), `label`, optional
`is-disabled`; its children become the panel.
Events: `pz:valuechange`, detail `{ value }`.
Differs from React: tabs are `<pz-tab>` children, not an `items` prop, and a tab's `id` is called
`value`. Setting `value` does not lock the selection: a click still switches tabs and updates `value`.

## `<pz-accordion>`

```html
<pz-accordion is-single-open>
  <pz-accordion-item title="How many hours can I upload?" is-default-open>Starter includes 10 hours.</pz-accordion-item>
  <pz-accordion-item title="Do guests need an account?">No.</pz-accordion-item>
</pz-accordion>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `is-single-open` / `isSingleOpen` | boolean | `false` | Opening one section closes the others. |

Children: one `<pz-accordion-item>` per section, with `title` and optional `is-default-open`; its
children become the body.
Events: none from Prism. The native `toggle` event fires on each `<details>` and does not bubble.
Differs from React: sections are children, not an `items` prop, and have no `id`. Changing
`is-single-open` re-renders and returns each section to its starting state.

## `<pz-breadcrumbs>`

```html
<pz-breadcrumbs items='[{"label":"Shows","href":"/shows"},{"label":"Season 3","href":"/shows/3"},{"label":"Episode 48"}]'></pz-breadcrumbs>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | json `{ label, href? }[]` | `[]` | Trail from the top level down. The last item is the current page. |
| `label` | string | `"Breadcrumb"` | Accessible name of the landmark. |

Children: none. Events: none.

## `<pz-pagination>`

```html
<pz-pagination label="Episode pages" count="24" default-value="7"></pz-pagination>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `count` | number | required | Total pages. Nothing renders when it is below 1 or missing. |
| `value` | number | none | Current page, from 1. Changing it redraws in place. Follows the user's choice. |
| `default-value` / `defaultValue` | number | `1` | Page shown at first when `value` is unset. |
| `sibling-count` / `siblingCount` | number | `1` | Pages shown on each side of the current one. |
| `label` | string | `"Pagination"` | Accessible name of the landmark. |

Children: none. Events: `pz:valuechange`, detail `{ value }` (the page number).
Differs from React: setting `value` does not lock the page; a click still moves and updates `value`.

## `<pz-stepper>`

```html
<pz-stepper label="Publish an episode" value="edit"
  steps='[{"id":"record","label":"Record","description":"Two tracks"},{"id":"edit","label":"Edit"},{"id":"schedule","label":"Schedule"}]'></pz-stepper>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the flow. |
| `steps` | json `{ id, label, description? }[]` | `[]` | Steps in order. |
| `value` | string | none | Id of the step in progress; earlier steps count as done. Changing it repaints in place. |
| `is-selectable` / `isSelectable` | boolean | `false` | Makes each step a button that reports a click. |

Children: none. Events: `pz:select`, detail `{ value, index }`, only with `is-selectable`. The
stepper never advances by itself: set `value` in your listener.
Differs from React: `is-selectable` stands in for passing `onStepSelect`.

## `<pz-menu>`

```html
<pz-menu label="Episode actions"
  items='[{"id":"rename","label":"Rename"},{"id":"unpublish","label":"Unpublish","isDisabled":true},{"id":"delete","label":"Delete","isDanger":true}]'></pz-menu>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Text on the button that opens the menu. |
| `items` | json `{ id, label, isDisabled?, isDanger? }[]` | `[]` | Actions in the list. |

Children: none. Events: `pz:select`, detail `{ value }` (the item's `id`).

## `<pz-tooltip>`

```html
<pz-tooltip content="Copies a private link that works for 7 days." side="bottom">
  <button type="button" class="pz-btn" data-variant="quiet" data-size="md">Share preview</button>
</pz-tooltip>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `content` | string | required | Short plain-text description of the control. |
| `side` | `"top"` \| `"bottom"` | `"top"` | Side of the control the tooltip sits on. |

Children: one focusable control. It gets `aria-describedby` pointing at the tooltip, added to any
it already has. When the child is another custom element, the first focusable element inside it
is described once it has rendered.
Events: none.
Differs from React: without `content` the control is still rendered, with no tooltip.


## `<pz-sidebar>`

Collapsible workspace navigation rail. Emits `pz:collapse` (`{ collapsed }`).

- **Attributes / properties:** `sections` (JSON `SidebarSection[]`), `header`, `footer`, `label`, `collapsed` (boolean), `collapsible` (boolean, default `true`)
