# Monitoring

System-monitoring panels, all drawn on the server (charts, gauges, the map). Each one sits inside a
`PrismScope`. Runtime functions come from `@prism/html` (`packages/html/src/monitoring.js`) and
take the component's root element. Panels with a title also take `headingLevel` (`2` to `6`,
default `3`; StatusHeadline defaults to `2`). Every component takes `class`. Status types
(`MonitorStatus`, `MonitorThresholds`) are exported from `StatusGlyph.astro`.

Things that differ from React in general: event callbacks become bubbling `pz:` events, and
state is the first render only. Any later change goes through the runtime functions.

## `<StatusGlyph>`

```astro
<StatusGlyph status="critical" isLabelShown />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `status` | `"ok" \| "warn" \| "critical" \| "unknown"` | required | The state |
| `label` | `string` | Healthy, Degraded, Down or No data | Words for the state |
| `isLabelShown` | `boolean` | `false` | Show the words; otherwise they are for screen readers only |
| `isPulsing` | `boolean` | `true` | A down glyph rings a few times |

Static. Runtime: `setStatusGlyph(glyph, props)`.

## `<StatusHeadline>`

```astro
<StatusHeadline services={[{ id: "api", name: "API", status: "ok" }]} updatedText="Checked 2 seconds ago" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `services` | `HeadlineService[]` | required | `{ id, name, status }`; the headline is written from these |
| `headline` | `string` | written | Replaces the written line |
| `updatedText` | `string` | none | Note under the headline |

The script only pauses the pulses while the headline is off screen. No events. Runtime: `setStatusHeadline(element, props)`.

## `<HealthTile>`

```astro
<HealthTile name="Search" value={640} unit="ms p95" thresholds={{ warn: 300, critical: 900 }} history={[90, 180, 640]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `name` | `string` | required | Service name, the heading |
| `value` | `number \| null` | required | The figure; `null` or non-finite shows "—" |
| `unit` | `string` | none | After the figure |
| `format` | `(value: number) => string` | `String` | Prints the figure, on the server |
| `history` | `number[]` | none | Trace, oldest first (two or more finite readings) |
| `thresholds` | `MonitorThresholds` | none | Works out the status |
| `status` | `MonitorStatus` | from value | Overrides `thresholds` |
| `note` | `string` | none | Line under the figure |

The script only pauses the animation off screen. No events. Runtime: `setHealthTile(tile, props)`.

## `<TimeSeries>`

```astro
<TimeSeries title="Checkout latency, p95" points={[{ label: "14:00", value: 182 }, { label: "14:05", value: 214 }]}
  limit={300} limitLabel="SLO" unit="ms" stepMinutes={5} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Heading and start of the chart's text alternative |
| `points` | `TimeSeriesPoint[]` | required | `{ label, value }`, oldest first |
| `baseline` | `number[]` | none | Earlier period, same count as `points` |
| `baselineLabel` | `string` | "earlier" | Names the baseline |
| `limit` / `limitLabel` | `number` / `string` | none / "Limit" | Limit line and its label |
| `unit` | `string` | none | After every reading |
| `locale` | `string` | none | Locale for printing readings |
| `numberFormat` | `Intl.NumberFormatOptions` | none | Number format, server and browser |
| `stepMinutes` | `number` | none | Minutes between readings; the summary then says for how long the limit was crossed |

Renders nothing when no reading is finite. The script adds the readout: point at the chart, or
focus it and use the arrow keys, Home or End. No events. Runtime: `setTimeSeries(figure, props)`.
- Differs from React: `format` is replaced by `locale` + `numberFormat`, because the browser
  redraws the chart from the figure's `data-pz-*` attributes.

## `<MetricGauge>`

```astro
<MetricGauge label="CPU" value={88} unit="%" thresholds={{ warn: 70, critical: 90 }} note="32 cores" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | What is measured; the meter's name |
| `value` | `number` | required | The reading; non-finite shows "—" |
| `min` / `max` | `number` | `0` / `100` | The dial's range |
| `unit` | `string` | none | After the reading |
| `format` | `(value: number) => string` | rounded | Prints the reading, on the server |
| `thresholds` | `MonitorThresholds` | none | Bands on the dial and the status |
| `note` | `string` | none | Line under the dial |

Static. Runtime: `setMetricGauge(gauge, props)`.

## `<ResourceMeters>`

```astro
<ResourceMeters title="Cluster capacity" lines={[{ id: "disk", label: "Disk", used: 84, capacity: 100, unit: "TB" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `lines` | `ResourceLine[]` | required | `{ id, label, used, capacity, unit? }` |
| `thresholds` | `MonitorThresholds` | 75 and 90 | Percent of capacity |
| `format` | `(value: number) => string` | `String` | Prints the amounts, on the server |
| `isSortedByUse` | `boolean` | `false` | Fullest first |

Static. Runtime: `setResourceMeters(meters, props)`.

## `<ServiceMap>`

```astro
<ServiceMap title="Request path"
  nodes={[{ id: "web", label: "Web app", status: "ok", column: 0 }, { id: "db", label: "Database", status: "critical", column: 1 }]}
  links={[{ from: "web", to: "db" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `nodes` | `ServiceNode[]` | required | `{ id, label, status, column, metric? }` |
| `links` | `ServiceLink[]` | required | `{ from, to }`: `from` calls `to` |
| `isPaused` | `boolean` | `false` | Starts with the traffic stopped |

The script traces a node's lines on pointer or focus and stops the traffic while the map is off
screen. No events. Runtime: `setServiceMapPaused(map, isPaused)` (a page with long-running
traffic should offer a pause button that calls it), `setServiceMap(map, props)`.
- Differs from React: `isPaused` is the first state only.

## `<IncidentTimeline>`

```astro
<IncidentTimeline title="Today" startMinutes={0} endMinutes={895}
  incidents={[{ id: "dns", title: "DNS slow", status: "warn", startMinutes: 190, endMinutes: 232 }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `startMinutes` / `endMinutes` | `number` | required | The window in minutes since midnight; the end is "now" |
| `incidents` | `TimelineIncident[]` | required | `{ id, title, status, startMinutes, endMinutes? }`; leave `endMinutes` out while it is ongoing |

Static. Runtime: `setIncidentTimeline(timeline, props)`.

## `<AlertFeed>`

```astro
<AlertFeed title="Alerts" canAcknowledge
  alerts={[{ id: "disk", severity: "warn", title: "Disk 81% full", source: "db · eu-west-1", timeText: "12 min ago" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `alerts` | `MonitorAlert[]` | required | `{ id, severity, title, source, timeText, isAcknowledged? }`, any order |
| `canAcknowledge` | `boolean` | `false` | An Acknowledge button on each open alert |
| `emptyText` | `string` | "No alerts. Everything is quiet." | Shown with no alerts |

- Event: `pz:acknowledge`, detail `{ id }`, after a button marks the alert acknowledged.
- Runtime: `setAlertFeed(feed, alerts)`, `acknowledgeAlert(feed, id)` (no event).
- Differs from React: `onAcknowledge` becomes `canAcknowledge` plus the event. The feed marks
  the alert itself instead of waiting for new props.
