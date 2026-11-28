# Prism elements: monitoring

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/monitoring.js"></script>
```

Every element must sit inside an element with class `pz`. Attributes are kebab-case, properties
camelCase. Lists and objects are JSON props: set the property, write a JSON attribute, or add a
child `<script type="application/json" data-prop="NAME">`. Data shapes are the React ones.

Shared differences from React: there is no `className`, and no `format` function. Numbers are
printed with `locale` and `number-format` (JSON options for `Intl.NumberFormat`) where React has
`format`; with neither, React's default applies. Every data prop is applied in place through the
html setter (`setHealthTile`, `setTimeSeries`, ...), so nothing replays its entrance, a point being
read stays read and a traced node stays traced. Only `heading-level` re-renders. Panels with a
`title` print `console.error` and render nothing without it. Without script the tag shows its
other children (for example a one-line fallback); they are replaced when it renders.

| Shared attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | Panel heading and accessible name (not on glyph, headline, tile, gauge). |
| `heading-level` / `headingLevel` | number | `3` (`2` on the headline) | Heading level, 2 to 6. |
| `locale`, `number-format` / `numberFormat` | string, JSON | none | Number formatting, where React has `format`. |

## `<pz-status-glyph>`

```html
<pz-status-glyph status="critical" is-label-shown></pz-status-glyph>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `status` | string | required | `ok`, `warn`, `critical` or `unknown`. |
| `label` | string | Healthy, Degraded, Down, No data | Words for the state. |
| `is-label-shown` / `isLabelShown` | boolean | `false` | Shows the words; otherwise they are for screen readers only. |
| `is-pulsing` / `isPulsing` | string or boolean | `true` | `is-pulsing="false"` (or the property `false`) turns the ring off. |

No children, no events.

## `<pz-status-headline>`

```html
<pz-status-headline updated-text="Checked 2 seconds ago">
  <script type="application/json" data-prop="services">[{ "id": "web", "name": "Web app", "status": "ok" }]</script>
</pz-status-headline>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `services` | JSON | `[]` | `{ id, name, status }`. The headline is written from these. |
| `headline` | string | written | Replaces the written line. |
| `updated-text` / `updatedText` | string | none | The note under the line. |

No events.

## `<pz-health-tile>`

```html
<pz-health-tile name="Search" value="92" unit="ms p95" thresholds='{"warn":300,"critical":900}' history="[88,92,90,95]"></pz-health-tile>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `name` | string | required | Service name, the heading. |
| `value` | number | `null` | The figure. Missing or not a number shows "—". |
| `unit`, `note` | string | none | Unit after the figure; line under it. |
| `history` | JSON | none | Recent readings, oldest first; drawn with two or more. |
| `thresholds` | JSON | none | `{ warn, critical, direction? }`; works out the status. |
| `status` | string | from value | Overrides the worked-out status. |

No events.

## `<pz-time-series>`

```html
<pz-time-series title="Checkout latency, p95" unit="ms" limit="300" limit-label="SLO" step-minutes="5">
  <script type="application/json" data-prop="points">[{ "label": "14:50", "value": 188 }, { "label": "14:55", "value": 191 }]</script>
</pz-time-series>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `points` | JSON | `[]` | `{ label, value }`, oldest first. No finite value: nothing renders (as React). |
| `baseline` | JSON | none | Numbers for an earlier period, same count as `points`. |
| `baseline-label` / `baselineLabel` | string | `"earlier"` | Names the baseline. |
| `limit`, `limit-label` / `limitLabel` | number, string | none, `"Limit"` | The limit line. |
| `unit` | string | `""` | Unit after each reading. |
| `step-minutes` / `stepMinutes` | number | none | Minutes between readings; gives the time over the limit. |

Point at the plot, or focus it and use ArrowLeft / ArrowRight / Home / End, to read a point. The
recipe's `data-pz-*` attributes are written on the figure. No events.

## `<pz-metric-gauge>`

```html
<pz-metric-gauge label="CPU" value="46" unit="%" note="32 cores" thresholds='{"warn":70,"critical":90}'></pz-metric-gauge>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | What is measured; the meter's accessible name. |
| `value` | number | none | The reading; missing shows "—" and leaves out `aria-valuenow`. |
| `min`, `max` | number | `0`, `100` | The dial's range. |
| `unit`, `note` | string | none | |
| `thresholds` | JSON | none | Draws the bands and colours the reading. |

Default format is a rounded number, as in React. No events.

## `<pz-resource-meters>`

```html
<pz-resource-meters title="Cluster capacity" is-sorted-by-use>
  <script type="application/json" data-prop="lines">[{ "id": "disk", "label": "Database disk", "used": 81, "capacity": 100, "unit": "TB" }]</script>
</pz-resource-meters>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `lines` | JSON | `[]` | `{ id, label, used, capacity, unit? }`. |
| `thresholds` | JSON | `{ "warn": 75, "critical": 90 }` | Percent of capacity. |
| `is-sorted-by-use` / `isSortedByUse` | boolean | `false` | Fullest first. |

No events.

## `<pz-service-map>`

```html
<pz-service-map title="Request path">
  <script type="application/json" data-prop="nodes">[{ "id": "web", "label": "Web app", "status": "ok", "column": 0 }, { "id": "db", "label": "Database", "status": "ok", "column": 1 }]</script>
  <script type="application/json" data-prop="links">[{ "from": "web", "to": "db" }]</script>
</pz-service-map>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `nodes` | JSON | `[]` | `{ id, label, status, column, metric? }`. |
| `links` | JSON | `[]` | `{ from, to }`: `from` calls `to`. |
| `is-paused` / `isPaused` | boolean | `false` | Stops the traffic (`setServiceMapPaused`); it also stops off screen. |

The traffic never ends: give people a pause control that sets `isPaused` and keeps its own
`aria-pressed` in step. Point at or focus a node to trace it. No events.

## `<pz-incident-timeline>`

```html
<pz-incident-timeline title="Today" start-minutes="0" end-minutes="895">
  <script type="application/json" data-prop="incidents">[{ "id": "dns", "title": "DNS slow", "status": "warn", "startMinutes": 190, "endMinutes": 232 }]</script>
</pz-incident-timeline>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `start-minutes` / `startMinutes` | number | required | Window start, minutes since midnight. |
| `end-minutes` / `endMinutes` | number | required | Window end, "Now" on the track. |
| `incidents` | JSON | `[]` | `{ id, title, status, startMinutes, endMinutes? }`; leave `endMinutes` out while ongoing. |

No events. Differs from React: the two window props are required attributes.

## `<pz-alert-feed>`

```html
<pz-alert-feed title="Alerts" is-acknowledgeable>
  <script type="application/json" data-prop="alerts">[{ "id": "disk", "severity": "warn", "title": "Disk 81% full", "source": "Primary database", "timeText": "12 min ago" }]</script>
</pz-alert-feed>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `alerts` | JSON | `[]` | `{ id, severity, title, source, timeText, isAcknowledged? }`, any order. |
| `is-acknowledgeable` / `isAcknowledgeable` | boolean | `false` | Gives open alerts an Acknowledge button. |
| `empty-text` / `emptyText` | string | "No alerts. Everything is quiet." | Shown with no alerts. |

Event: `pz:acknowledge`, detail `{ id }`, from a button. Differs from React: `is-acknowledgeable`
stands in for passing `onAcknowledge`, and the element marks the alert acknowledged itself (React
waits for new `alerts`); the `alerts` property follows. Focus moves to the next open alert's button,
or the list.
