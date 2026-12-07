# Display components (Vue)

Types are exported from `src/types/display.ts`. `className` becomes Vue's `class`, which lands on
the root element of every component.

## `<DataTable>`

```vue
<script setup lang="ts">
import { ref } from "vue";
import DataTable from "@prism/vue/DataTable.vue";
import type { DataTableColumn, DataTableSort } from "@prism/vue/types/display";

interface Episode { id: string; title: string; published: string; listens: number }
const columns: DataTableColumn<Episode>[] = [
  { id: "title", header: "Episode", cell: (row) => row.title, sortValue: (row) => row.title, isRowHeader: true },
  { id: "published", header: "Published", sortValue: (row) => row.published },
  { id: "listens", header: "Listens", cell: (row) => row.listens, sortValue: (row) => row.listens, isNumeric: true },
];
const sort = ref<DataTableSort | null>(null);
</script>

<template>
  <DataTable v-model:sort="sort" caption="Recent episodes" :columns="columns" :rows="episodes" :get-row-id="(row) => row.id">
    <template #cell-published="{ row }"><time :datetime="row.published">{{ row.published }}</time></template>
  </DataTable>
</template>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | `string` | required | Names the table. Always read by screen readers. |
| `isCaptionHidden` | `boolean` | `false` | Hides the caption visually. |
| `columns` | `DataTableColumn<Row>[]` | required | `id`, `header`, `cell?`, `sortValue?`, `isNumeric?`, `isRowHeader?`. |
| `rows` | `Row[]` | required | The records. |
| `getRowId` | `(row) => string` | required | Stable key of a row. |
| `defaultSort` | `DataTableSort \| null` | `null` | First sort when `v-model:sort` is not bound. |
| `emptyMessage` | `string` | `"Nothing to show yet."` | Shown when there are no rows. |

- v-model: `v-model:sort` (`DataTableSort | null`, `{ columnId, direction }`). Optional. A bound value always wins: user input only emits `update:sort`, and what shows changes only when the parent changes the value.
- Emits: `update:sort` with the new `DataTableSort`.
- Slots: `cell-<column id>`, receives `{ row, column }`. It wins over the column's `cell`.
- Differs from React: `cell` returns text (`string | number`) and is optional; rich cells are
  slots. `sort` / `onSortChange` are `v-model:sort`. The component is generic over the row type.

## `<BarChart>`

```vue
<BarChart label="Listens this week" :data="[{ label: 'Mon', value: 1840 }, { label: 'Tue', value: 920, isCurrent: true }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the chart. |
| `data` | `BarChartItem[]` | required | `label`, `value`, `isCurrent?`. Negative values draw as zero. |
| `format` | `(value: number) => string` | `String` | Text of each value. |
| `categoryHeader` | `string` | `"Item"` | Heading of the first column of the screen reader table. |
| `valueHeader` | `string` | `"Value"` | Heading of the second column. |
| `currentLabel` | `string` | `"current"` | Added to the current bar for screen readers. |
| `emptyMessage` | `string` | `"No data yet."` | Shown when `data` is empty. |

No v-model, emits or slots. Same as React.

## `<DonutChart>`

```vue
<DonutChart label="Listens by app" :segments="[{ label: 'Player', value: 18400 }, { label: 'Web', value: 3700 }]" total-label="listens" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the chart. |
| `segments` | `DonutSegment[]` | required | `label`, `value`. Beyond the fifth they are added together. |
| `totalLabel` | `string` | `"Total"` | Caption under the total. |
| `format` | `(value: number) => string` | `String` | Text of each value and of the total. |
| `otherLabel` | `string` | `"Other"` | Name of the folded segment. |
| `emptyMessage` | `string` | `"No data yet."` | Shown when no segment is above zero. |

No v-model, emits or slots. Same as React.

## `<StatCard>`

```vue
<StatCard label="Listens this week" value="14,720" :change="{ direction: 'up', amount: '12%', comparison: 'on last week' }" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | What the number is. |
| `value` | `string \| number` | none | The headline number. |
| `change` | `StatChange` | none | `direction` (`up`, `down`, `flat`), `amount`, `comparison?`. |
| `directionLabels` | `Record<StatChangeDirection, string>` | `Up`, `Down`, `No change` | Words read before the amount. |

- Slots: default (a small chart; its wrapper is left out when empty), `value` (replaces the `value` text).
- Differs from React: `value` is text plus a `value` slot; `children` is the default slot.

## `<MediaCard>`

```vue
<MediaCard title="Pricing a show nobody asked for" href="/episodes/48" description="Amara Okafor on charging early." meta="41 minutes">
  <template #media><img src="/covers/48.jpg" alt="" /></template>
  <template #action><Button variant="quiet" size="sm">Save for later</Button></template>
</MediaCard>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Names the card; it is the link. |
| `href` | `string` | required | Where the card goes. Unsafe schemes such as `javascript:` are refused. |
| `description` | `string` | none | One or two sentences. |
| `meta` | `string` | none | One short line such as a date. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | Level of the title's heading. |

- Slots: `media`, `meta` (wins over the prop), `action`.
- Differs from React: `media` and `action` are slots; `meta` is text plus a slot; `href` goes through `safeHref`.

## `<CompareSlider>`

```vue
<CompareSlider v-model="position" label="Compare raw and mastered audio" before-label="Raw" after-label="Mastered">
  <template #before><img src="/raw.png" alt="" /></template>
  <template #after><img src="/mastered.png" alt="" /></template>
</CompareSlider>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the slider. |
| `beforeLabel` | `string` | `"Before"` | Tag on the start side, also read in the value text. |
| `afterLabel` | `string` | `"After"` | Tag on the end side. |
| `defaultValue` | `number` | `50` | First position when `v-model` is not bound. |

- v-model: `number`, 0 to 100, how much of the "before" side shows. Optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Emits: `update:modelValue` with the new number.
- Slots: `before`, `after` (`after` sets the height).
- Differs from React: `before` / `after` are slots; `value` / `onValueChange` are `v-model`.

## `<Timeline>`

```vue
<Timeline label="Episode 48 history" :items="[{ id: 'review', title: 'Sent for review', date: 'Today', dateTime: '2026-11-27', isCurrent: true }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the list. |
| `items` | `TimelineItem[]` | required | `id`, `title`, `date`, `dateTime?`, `description?`, `isCurrent?`. |
| `currentLabel` | `string` | `"Latest"` | Text on the current item's marker. |
| `emptyMessage` | `string` | `"Nothing has happened yet."` | Shown when `items` is empty. |

- Slots: one per item, named after the item's `id`, receives `{ item }`; it replaces the description text.
- Differs from React: `description` is text; rich descriptions are slots.

## `<Tag>`

```vue
<Tag label="Pricing" has-dot is-removable @remove="removeTopic('Pricing')" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Text of the tag. |
| `hasDot` | `boolean` | `false` | Shows a dot before the label. |
| `isRemovable` | `boolean` | `false` | Adds the remove button. |
| `removeLabel` | `string` | `"Remove"` | Verb naming the remove button, followed by the label. |

- Emits: `remove` (no payload). The tag does not remove itself; take it out of your list.
- Differs from React: React shows the button when `onRemove` is passed; Vue needs `is-removable`.

## `<KeyValueList>`

```vue
<KeyValueList label="Episode details" :items="[{ label: 'Guest', value: 'Amara Okafor' }, { label: 'Sponsor', value: '' }]" empty-value="No sponsor yet" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | none | Names the list for screen readers. |
| `items` | `KeyValueItem[]` | required | `label`, `value?` (`string \| number \| null`). |
| `emptyValue` | `string` | `"Not set"` | Shown for a null, undefined or empty value. |

- Slots: `value`, receives `{ item, index }`; draws every value that is not missing.
- Differs from React: `value` is text; rich values go through the one `value` slot (items have no id).

## `<CodeBlock>`

```vue
<CodeBlock :code="snippet" filename="embed.html" copy-label="Copy code" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `code` | `string` | required | The snippet, shown as text. |
| `filename` | `string` | none | Shown in the header and names the block. |
| `label` | `string` | `"Code"` | Names the code area when there is no filename. |
| `copyLabel` | `string` | `"Copy"` | Text of the copy button. |
| `copiedLabel` | `string` | `"Copied"` | Status after a copy. |
| `copyFailedLabel` | `string` | `"Could not copy. Select the text instead."` | Status when the browser refuses. |

No v-model, emits or slots. Same as React.


## TreeView

Hierarchical expandable tree (`role="tree"` / `role="treeitem"`) with roving `tabindex` and arrow-key navigation.

- **Props:** `nodes: TreeNode[]`, `modelValue?: string`, `defaultSelectedId?: string`, `defaultExpandedIds?: string[]`, `label?: string`
- **Emits:** `update:modelValue(id: string)`, `select(node: TreeNode)`
