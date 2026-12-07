# Display components

Server-rendered. `DataTable`, `CompareSlider`, `Tag` and `CodeBlock` load the display behaviour
(`packages/html/src/display.js`); the rest are static. Events bubble; runtime functions are the
exports of that module and take the component's root element.

## `<DataTable>`

```astro
---
import DataTable from "@prism/astro/DataTable.astro";
import type { DataTableColumn } from "@prism/astro/DataTable.astro";

interface Episode { title: string; listens: number }
const columns: DataTableColumn<Episode>[] = [
  { id: "title", header: "Episode", cell: (row) => row.title, sortValue: (row) => row.title, isRowHeader: true },
  { id: "listens", header: "Listens", cell: (row) => row.listens.toLocaleString("en-US"), sortValue: (row) => row.listens, isNumeric: true },
];
---
<DataTable caption="Recent episodes" columns={columns} rows={episodes} defaultSort={{ columnId: "listens", direction: "descending" }} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | `string` | required | Names the table; shown above it unless hidden. |
| `isCaptionHidden` | `boolean` | `false` | Keeps the caption for screen readers only. |
| `columns` | `DataTableColumn<Row>[]` | required | `id`, `header`, `cell(row)` (text), `sortValue?(row)`, `isNumeric?`, `isRowHeader?`. |
| `rows` | `Row[]` | required | The records. |
| `defaultSort` | `{ columnId, direction } \| null` | `null` | Order of the first render. |
| `emptyMessage` | `string` | `"Nothing to show yet."` | Shown when there are no rows. |
| `class` | `string` | | Added to the root. |

- Events: `pz:sortchange` on `.pz-table`, detail `{ columnId, direction }`.
- Runtime: `sortDataTable(table, { columnId, direction })`.
- Differs from React: `cell` returns text, not a node. A column with `sortValue` is sortable, and the value is written to `data-pz-sort-value` (when it differs from the cell text) for the browser to sort by. No `sort`, `onSortChange` or `getRowId`.

## `<BarChart>`

```astro
<BarChart label="Listens this week" data={[{ label: "Mon", value: 1840 }, { label: "Tue", value: 920, isCurrent: true }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the chart. |
| `data` | `{ label, value, isCurrent? }[]` | required | One bar each; negative values draw as zero. |
| `format` | `(value: number) => string` | `String` | Value text. Runs on the server. |
| `categoryHeader` | `string` | `"Item"` | First heading of the screen reader table. |
| `valueHeader` | `string` | `"Value"` | Second heading of the screen reader table. |
| `currentLabel` | `string` | `"current"` | Added to the current bar's name in that table. |
| `emptyMessage` | `string` | `"No data yet."` | Shown when `data` is empty. |
| `class` | `string` | | Added to the figure. |

Static: no events. For data that arrives in the browser, `renderBarChart(figure, options)`. Same as React.

## `<DonutChart>`

```astro
<DonutChart label="Listens by app" totalLabel="listens" segments={[{ label: "Player", value: 18400 }, { label: "Apps", value: 14900 }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the chart. |
| `segments` | `{ label, value }[]` | required | Two to five; the rest are added into one. Zero or less is left out. |
| `totalLabel` | `string` | `"Total"` | Caption under the total. |
| `format` | `(value: number) => string` | `String` | Value text. Runs on the server. |
| `otherLabel` | `string` | `"Other"` | Name of the folded segment. |
| `emptyMessage` | `string` | `"No data yet."` | Shown when nothing is above zero. |
| `class` | `string` | | Added to the figure. |

Static: no events. For data that arrives in the browser, `renderDonutChart(figure, options)`. Same as React.

## `<StatCard>`

```astro
<StatCard label="Listens this week" value="14,720" change={{ direction: "up", amount: "12%", comparison: "on last week" }} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | What the number is. |
| `value` | `string \| number` | | The number as shown. |
| `change` | `{ direction: "up" \| "down" \| "flat", amount, comparison? }` | | How it moved. `amount` is not shown when flat. |
| `directionLabels` | `Record<direction, string>` | `Up`, `Down`, `No change` | Words before the amount. |
| `class` | `string` | | Added to the root. |

- Slots: default (a small chart, such as a Sparkline); `value` (in place of the prop when the value needs markup).
- Static. Differs from React: `value` is text or the `value` slot; the surface markup is written in place.

## `<MediaCard>`

```astro
<MediaCard title="Pricing a show nobody asked for" href="/shows/48" description="Amara Okafor on charging early." meta="41 minutes">
  <img slot="media" src="/covers/48.jpg" alt="" />
  <Button slot="action" variant="quiet" size="sm">Save for later</Button>
</MediaCard>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | The link text; its hit area covers the card. |
| `href` | `string` | required | Checked by `safeHref`; a `javascript:` URL stops the render. |
| `description` | `string` | | One or two sentences. |
| `meta` | `string` | | One short line such as a date. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | Heading tag of the title. |
| `class` | `string` | | Added to the article. |

- Slots: `media` (decoration: give images `alt=""`), `meta` (in place of the prop), `action` (one separate control).
- Static. Differs from React: `media` and `action` are slots; `meta` is text or a slot.

## `<CompareSlider>`

```astro
<CompareSlider label="Compare raw and mastered audio" beforeLabel="Raw" afterLabel="Mastered" defaultValue={45}>
  <img slot="before" src="/raw.png" alt="" />
  <img slot="after" src="/mastered.png" alt="" />
</CompareSlider>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the slider. |
| `beforeLabel` | `string` | `"Before"` | Tag on the start side. |
| `afterLabel` | `string` | `"After"` | Tag on the end side. |
| `defaultValue` | `number` | `50` | How much of "before" shows at first, 0 to 100. |
| `class` | `string` | | Added to the root. |

- Slots: `before`, `after` (sets the height). Neither can be interactive.
- Events: `pz:valuechange` on `.pz-compare`, detail `{ value }`.
- Runtime: `setCompareValue(compare, value)`.
- Differs from React: no `value` or `onValueChange`; `before` and `after` are slots.

## `<Timeline>`

```astro
<Timeline label="Episode 48 history" items={[
  { id: "sent", title: "Sent to the guest", date: "Today, 09:12", dateTime: "2026-11-27T09:12", isCurrent: true },
  { id: "edited", title: "Edit finished", date: "24 November", description: "41 minutes." },
]}>
  <p slot="sent">Amara has until <strong>Monday</strong>.</p>
</Timeline>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the list. |
| `items` | `{ id, title, date, dateTime?, description?, isCurrent? }[]` | required | Events in reading order. |
| `currentLabel` | `string` | `"Latest"` | Badge text on the current item. |
| `emptyMessage` | `string` | `"Nothing has happened yet."` | Shown when `items` is empty. |
| `class` | `string` | | Added to the list (or to the empty message). |

- Slots: one per item, named after its `id`, for a description with markup; it replaces `description`.
- Static. Differs from React: `description` is text; rich descriptions are slots.

## `<Tag>`

```astro
<Tag label="Pricing" hasDot isRemovable />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | The tag's text. |
| `hasDot` | `boolean` | `false` | Small dot before the label. |
| `isRemovable` | `boolean` | `false` | Adds the remove button. |
| `removeLabel` | `string` | `"Remove"` | Verb in the button's name, followed by the label. |
| `class` | `string` | | Added to the tag. |

- Events: `pz:remove` on the tag, detail `{ label }`, fired just before the behaviour removes the tag (and its `li` when the tag is alone in one) and moves focus to a neighbouring remove button.
- Differs from React: `isRemovable` replaces `onRemove`, and the tag removes itself. The first tag on a page carries the behaviour's `<script>` inside its span.

## `<KeyValueList>`

```astro
<KeyValueList label="Episode details" items={[{ label: "Guest", value: "Amara Okafor" }, { label: "Sponsor", value: null }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | | Names the list for screen readers. |
| `items` | `{ label, value: string \| number \| null \| undefined }[]` | required | One row each. |
| `emptyValue` | `string` | `"Not set"` | Shown for a value that is null, undefined or empty. |
| `class` | `string` | | Added to the root. |

Static. Differs from React: values are text, not nodes.

## `<CodeBlock>`

```astro
<CodeBlock filename="embed.html" code={`<iframe src="https://example.com/embed"></iframe>`} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `code` | `string` | required | The snippet; escaped for you. |
| `filename` | `string` | | Shown in the header and names the block. |
| `label` | `string` | `"Code"` | Names the code area when there is no filename. |
| `copyLabel` | `string` | `"Copy"` | Text of the copy button. |
| `copiedLabel` | `string` | `"Copied"` | Status after a copy. |
| `copyFailedLabel` | `string` | `"Could not copy. Select the text instead."` | Status when the browser refuses. |
| `class` | `string` | | Added to the root. |

No events and no runtime function. The status clears after two seconds. Same props as React.


## TreeView

Expandable hierarchical tree with full arrow-key navigation. Emits `pz:select` (`{ id }`).

- **Props:** `nodes: TreeNode[]`, `defaultSelectedId?: string`, `defaultExpandedIds?: string[]`, `label?: string`
