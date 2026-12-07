# Prism elements: display

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/display.js"></script>
```

Every element renders the Prism markup into its own light DOM and is invisible to layout
(`display: contents`). JSON props can be set as a property, as a JSON attribute, or as a child
`<script type="application/json" data-prop="name">`. A required attribute that is missing logs a
`console.error` and the element renders nothing.

## `<pz-data-table>`

```html
<pz-data-table caption="Recent episodes" default-sort='{"columnId":"listens","direction":"descending"}'>
  <script type="application/json" data-prop="columns">
    [{ "id": "title", "header": "Episode", "isRowHeader": true, "isSortable": true },
     { "id": "published", "header": "Published", "isSortable": true },
     { "id": "listens", "header": "Listens", "isNumeric": true, "isSortable": true }]
  </script>
  <script type="application/json" data-prop="rows">
    [{ "title": "Cold opens", "published": { "text": "5 Nov", "sortValue": "2026-11-05", "dateTime": "2026-11-05" },
       "listens": { "text": "9,340", "sortValue": 9340 } }]
  </script>
</pz-data-table>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `caption` | string | required | Names the table. |
| `is-caption-hidden` / `isCaptionHidden` | boolean | `false` | Hides the caption visually. |
| `columns` | JSON | `[]` | `{ id, header, isNumeric?, isRowHeader?, isSortable? }`. From script a column may also carry `cell(row)` (returns text or a Node) and `sortValue(row)` (makes it sortable), as in React. |
| `rows` | JSON | `[]` | Objects keyed by column id. A cell is text, a number, or `{ text, sortValue?, dateTime? }`; `dateTime` wraps the text in `<time>`. |
| `sort` | JSON | none | `{ columnId, direction }`. Setting it sorts in place (`sortDataTable`); `null` restores the given row order. |
| `default-sort` / `defaultSort` | JSON | `null` | Sort applied on first render. |
| `empty-message` / `emptyMessage` | string | `Nothing to show yet.` | Shown when there are no rows. |

Events: `pz:sortchange`, detail `{ columnId, direction }`, when a header is clicked.

Differs from React: no `getRowId`. JSON columns use `isSortable` instead of a `sortValue` function, and
cells compare by `sortValue`, else by their text. The element always sorts on click (there is no
controlled mode); the `sort` property is not updated by clicks, so read the event. The user's sort
is kept when `rows` or `columns` change.

## `<pz-bar-chart>`

```html
<pz-bar-chart label="Listens this week" category-header="Day" value-header="Listens"
  data='[{"label":"Mon","value":1840},{"label":"Tue","value":920,"isCurrent":true}]'></pz-bar-chart>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Names the chart. |
| `data` | JSON | `[]` | `{ label, value, isCurrent? }` per bar. |
| `format` | function (property only) | `String` | Turns a value into its text, e.g. `chart.format = (n) => n.toLocaleString()`. |
| `category-header` / `categoryHeader` | string | `Item` | Screen reader table heading. |
| `value-header` / `valueHeader` | string | `Value` | Screen reader table heading. |
| `current-label` / `currentLabel` | string | `current` | Added to the current bar's name for screen readers. |
| `empty-message` / `emptyMessage` | string | `No data yet.` | Shown when `data` is empty. |

No events. Every prop change redraws the figure.

## `<pz-donut-chart>`

```html
<pz-donut-chart label="Listens by app" total-label="listens"
  segments='[{"label":"Tideline player","value":18400},{"label":"Web embeds","value":3700}]'></pz-donut-chart>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Names the chart. |
| `segments` | JSON | `[]` | `{ label, value }`. Zero or negative values are dropped; beyond five, the rest are added together. |
| `total-label` / `totalLabel` | string | `Total` | Caption under the total. |
| `format` | function (property only) | `String` | Turns a value into its text. |
| `other-label` / `otherLabel` | string | `Other` | Name of the folded segment. |
| `empty-message` / `emptyMessage` | string | `No data yet.` | Shown when nothing is left to draw. |

No events.

## `<pz-stat-card>`

```html
<pz-stat-card label="Listens this week" value="14,720"
  change='{"direction":"up","amount":"12%","comparison":"on last week"}'></pz-stat-card>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | What the number is. |
| `value` | string | required unless slotted | The headline number. |
| `change` | JSON | none | `{ direction, amount, comparison? }`; direction is `"up"`, `"down"` or `"flat"`. |
| `direction-labels` / `directionLabels` | JSON | `{ "up": "Up", "down": "Down", "flat": "No change" }` | Words before the amount; a partial object overrides only those keys. |

Children: default slot is the small chart (`.pz-stat__chart`); a `slot="value"` child replaces the
`value` attribute when the value needs markup. No events.

## `<pz-media-card>`

```html
<pz-media-card title="Pricing a show nobody asked for" href="/shows/48" description="Amara Okafor on charging early." meta="41 minutes">
  <img slot="media" src="/covers/48.jpg" alt="" style="inline-size:100%;block-size:100%;object-fit:cover">
  <button slot="action" type="button" class="pz-btn" data-variant="quiet" data-size="sm">Save for later</button>
</pz-media-card>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | The card's name; it is the link. |
| `href` | string | required | Where the card goes. |
| `description` | string | none | One paragraph under the title. |
| `meta` | string | none | One short line such as a date. |
| `heading-level` / `headingLevel` | number | `3` | 2, 3 or 4. |

Slots: `media` (artwork, decorative), `action` (one separate control), `meta` (replaces the `meta`
attribute when it needs markup). No events.

Differs from React: `title` is also HTML's tooltip attribute, so browsers show it as a tooltip over the card.

## `<pz-compare-slider>`

```html
<pz-compare-slider label="Compare raw and mastered audio" before-label="Raw" after-label="Mastered" default-value="45">
  <img slot="before" src="raw.png" alt="">
  <img slot="after" src="mastered.png" alt="">
</pz-compare-slider>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Names the slider. |
| `before-label` / `beforeLabel` | string | `Before` | Tag on the start side. |
| `after-label` / `afterLabel` | string | `After` | Tag on the end side. |
| `value` | number | none | How much of "before" shows, 0 to 100. Setting it moves the divider in place (`setCompareValue`). |
| `default-value` / `defaultValue` | number | `50` | Starting position when `value` is absent. |

Slots: `before` and `after` (required content; `after` sets the height; neither can be interactive).

Events: `pz:valuechange`, detail `{ value }`, on drag or arrow keys. The element then writes the new
position to its `value` attribute, so `element.value` is always current.

## `<pz-timeline>`

```html
<pz-timeline label="Episode 48 history" current-label="Now">
  <pz-timeline-item title="Sent to the guest" date="Today, 09:12" date-time="2026-11-27T09:12" is-current>Amara has until Monday.</pz-timeline-item>
  <pz-timeline-item title="Edit finished" date="24 November" date-time="2026-11-24"></pz-timeline-item>
</pz-timeline>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Names the list. |
| `items` | JSON | none | `{ title, date, dateTime?, description?, isCurrent? }`; used instead of the children when set. |
| `current-label` / `currentLabel` | string | `Latest` | Text on the current item's badge. |
| `empty-message` / `emptyMessage` | string | `Nothing has happened yet.` | Shown when there are no events. |

Children: `<pz-timeline-item>` with `title`, `date`, `date-time`, `is-current`; its content is the
description and may hold markup. No events. Differs from React: item `id` is not needed.

## `<pz-tag>`

```html
<pz-tag label="Pricing" has-dot removable></pz-tag>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required (or the element's text) | The tag's text. |
| `has-dot` / `hasDot` | boolean | `false` | Small dot before the label. |
| `removable` | boolean | `false` | Adds the remove button. |
| `remove-label` / `removeLabel` | string | `Remove` | Verb in the button's name, followed by the label. |

Events: `pz:remove`, detail `{ label }`, fired just before the tag leaves the page. The whole
`<pz-tag>` is removed (with its `<li>` when it is the only thing in it) and focus moves to the next
removable tag, or the previous one.

Differs from React: `removable` stands in for passing `onRemove`, and the tag removes itself.

## `<pz-key-value-list>`

```html
<pz-key-value-list label="Episode details" items='[{"label":"Guest","value":"Amara Okafor"},{"label":"Sponsor","value":null}]'></pz-key-value-list>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | none | Names the list for screen readers. |
| `items` | JSON | none | `{ label, value }`; used instead of the children when set. |
| `empty-value` / `emptyValue` | string | `Not set` | Shown for a value that is null, missing or empty. |

Children: `<pz-key-value-item label="Feed"><a href="/feed.xml">feed.xml</a></pz-key-value-item>` for
values that need markup; an empty item counts as missing. No events.

## `<pz-code-block>`

```html
<pz-code-block filename="embed.html" copy-label="Copy code">
&lt;iframe src="https://tideline.example/embed/48"&gt;&lt;/iframe&gt;
</pz-code-block>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `code` | string | the element's text | The snippet. As text content, escape `<` and `&`; the first line break and trailing whitespace are dropped. |
| `filename` | string | none | Shown in the header and names the block. |
| `label` | string | `Code` | Names the code area when there is no filename. |
| `copy-label` / `copyLabel` | string | `Copy` | Copy button text. |
| `copied-label` / `copiedLabel` | string | `Copied` | Status after copying. |
| `copy-failed-label` / `copyFailedLabel` | string | `Could not copy. Select the text instead.` | Status when the browser refuses. |

No events.


## `<pz-treeview>`

Hierarchical expandable tree with arrow-key navigation. Emits `pz:select` (`{ id }`).

- **Attributes / properties:** `nodes` (JSON `TreeNode[]`), `selected-id`, `expanded-ids` (JSON `string[]`), `label`
