# Navigation

Types (`TabItem`, `SiteNavLink`, `AccordionItem`, `BreadcrumbItem`, `StepperStep`, `MenuItem`) are exported
from `src/types/navigation.ts`. Every component has one root element, so `class`, `id` and other attributes
fall through to it. All `href` values pass through `safeHref()`: anything but http, https, mailto, tel or a
relative URL is dropped and logged.

## `<SiteNav>`

```vue
<SiteNav :links="[{ label: 'Episodes', href: '/episodes', isCurrent: true }, { label: 'Plans', href: '/plans' }]">
  <template #brand>Tideline</template>
  <template #actions><Button>Start a show</Button></template>
</SiteNav>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `links` | `ReadonlyArray<SiteNavLink>` | required | `{ label, href, isCurrent? }`; `isCurrent` sets `aria-current="page"`. |
| `label` | `string` | `"Main"` | Accessible name for the link landmark. |
| `menuLabel` | `string` | `"Menu"` | Text on the button that opens the links when the header is narrow. |

- v-model: none. Emits: none.
- Slots: `brand` (logo or site name), `actions` (buttons at the end; the wrapper is left out when empty).
- Differs from React: `brand` and `actions` are slots, not props.

## `<Tabs>`

```vue
<Tabs v-model="tab" label="Episode 48" :items="[{ id: 'notes', label: 'Show notes' }, { id: 'guests', label: 'Guests' }]">
  <template #notes>Notes panel</template>
  <template #guests="{ item }">Panel for {{ item.label }}</template>
</Tabs>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the tab list. |
| `items` | `ReadonlyArray<TabItem>` | required | `{ id, label, isDisabled? }`. |
| `defaultValue` | `string` | first enabled tab | Selected id when `v-model` is not bound. |

- When the selected id is missing, removed or disabled, the first enabled tab is shown instead.
- v-model: selected tab id (`string`), optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Emits: `update:modelValue` (id).
- Slots: one per item, named after its `id`, receiving `{ item }`.
- Differs from React: panel content is a slot, not `item.content`; DOM ids use the item's index.

## `<Accordion>`

```vue
<Accordion :items="[{ id: 'hours', title: 'How many hours?', isDefaultOpen: true }, { id: 'guests', title: 'Guests?' }]" is-single-open>
  <template #hours>Starter includes 10 hours.</template>
  <template #guests>No account needed.</template>
</Accordion>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `ReadonlyArray<AccordionItem>` | required | `{ id, title, isDefaultOpen? }`. |
| `isSingleOpen` | `boolean` | `false` | Opening one section closes the others. |

- v-model: none. Emits: `toggle` (`{ id, isOpen }`) after a section opens or closes, including a section
  closed by opening another and one that starts open. Listen with `@toggle` on the component.
- Slots: one per item, named after its `id`, receiving `{ item }`.
- Differs from React: section bodies are slots, not `item.content`.

## `<Breadcrumbs>`

```vue
<Breadcrumbs :items="[{ label: 'Shows', href: '/shows' }, { label: 'Episode 48' }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `ReadonlyArray<BreadcrumbItem>` | required | `{ label, href? }` from the top level down; the last is the current page. |
| `label` | `string` | `"Breadcrumb"` | Accessible name for the landmark. |

- v-model, emits, slots: none.
- Differs from React: an unsafe `href` renders the link without an `href`.

## `<Pagination>`

```vue
<Pagination v-model="page" label="Episode pages" :count="24" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `count` | `number` | required | Total number of pages. Below 1 renders nothing. |
| `defaultValue` | `number` | `1` | Page shown at first when `v-model` is not bound. |
| `siblingCount` | `number` | `1` | Pages shown on each side of the current one. |
| `label` | `string` | `"Pagination"` | Accessible name for the landmark. |

- v-model: current page (`number`, from 1), optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Emits: `update:modelValue` (page).
- Slots: none.

## `<Stepper>`

```vue
<Stepper label="Publish an episode" :steps="[{ id: 'record', label: 'Record' }, { id: 'edit', label: 'Edit', description: 'Cut and level' }]" value="edit" />
<Stepper label="Set up a show" :steps="steps" :value="step" @step-select="step = $event" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the flow. |
| `steps` | `ReadonlyArray<StepperStep>` | required | `{ id, label, description? }` in order. |
| `value` | `string` | required | Id of the step in progress; steps before it count as done. |

- v-model: none. `value` is one-way, as in React: the stepper never advances by itself.
- Emits: `step-select` (id). Binding a listener turns each step into a button; without one, steps are plain.
- Slots: none.
- Differs from React: `step-select` is declared as the function prop `onStepSelect` (not in `defineEmits`),
  because the component must know whether a listener is bound. `@step-select` works as usual.

## `<Menu>`

```vue
<Menu label="Episode actions" :items="[{ id: 'rename', label: 'Rename' }, { id: 'delete', label: 'Delete', isDanger: true }]" @select="onSelect" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Text on the button that opens the menu. |
| `items` | `ReadonlyArray<MenuItem>` | required | `{ id, label, isDisabled?, isDanger? }`. |

- v-model: none.
- Emits: `select` (id of the chosen enabled item).
- Slots: none.
- Keys: ArrowDown on the button opens; ArrowUp/ArrowDown/Home/End move; Tab or a choice closes and returns
  focus to the button; Escape and outside clicks close (native popover).

## `<Tooltip>`

```vue
<Tooltip content="Copies a private link that works for 7 days." side="bottom">
  <Button variant="quiet">Share preview</Button>
</Tooltip>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `content` | `string` | required | Short plain-text description of the control. |
| `side` | `"top" \| "bottom"` | `"top"` | Which side of the control the tooltip sits on. |

- v-model: none. Emits: none.
- Slots: default, exactly one focusable element (button, link or a component rendering one). It receives
  `aria-describedby` for the tooltip, added after any value it already has. Extra nodes are ignored.


## Sidebar

Collapsible workspace navigation rail with grouped sections, active `aria-current="page"` highlight, badges, and `#header` / `#footer` slots.

- **Props:** `sections: SidebarSection[]`, `collapsed?: boolean`, `defaultCollapsed?: boolean`, `isCollapsible?: boolean`, `label?: string`
- **Emits:** `update:collapsed(collapsed: boolean)`, `select(item: SidebarItem)`
- **Slots:** `header`, `footer`
