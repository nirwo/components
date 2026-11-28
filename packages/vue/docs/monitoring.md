# Monitoring

System health panels. Every component renders the same markup and classes as React and re-renders
when its props change. Status is never shown by colour alone: each state has a shape and words.
Types are exported from `src/types/monitoring.ts`; the helpers `worstStatus`, `compareSeverity` and
`statusForValue` from `src/lib/monitoring-status.ts`. Bad data never throws: non-finite readings
count as missing, exactly as in React.

Shared props, left out of the tables below:

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` / `name` | `string` | required | Heading text, also the group's accessible name. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` (`2` for StatusHeadline) | Heading tag for the title. |
| `format` | `(value: number) => string` | `String` | Turns a reading into text. |

`MonitorStatus` is `"ok" | "warn" | "critical" | "unknown"`. `MonitorThresholds` is
`{ warn, critical, direction?: "above" | "below" }`.

None of these components has a v-model. Only AlertFeed emits. None has slots.

## `<StatusGlyph>`

```vue
<StatusGlyph status="warn" is-label-shown />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `status` | `MonitorStatus` | required | The state to show. |
| `label` | `string` | Healthy, Degraded, Down or No data | Words for the state. |
| `isLabelShown` | `boolean` | `false` | Show the words; hidden words are still read out. |
| `isPulsing` | `boolean` | `true` | A down glyph sends out a few rings. Turn off in dense lists. |

## `<StatusHeadline>`

```vue
<StatusHeadline :services="services" updated-text="Checked 20 seconds ago" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `services` | `HeadlineService[]` | required | `{ id, name, status }`. The headline is written from these. |
| `headline` | `string` | written for you | Replaces the written headline. |
| `updatedText` | `string` | none | Line under the headline. |

The sweep pauses while off screen.

## `<HealthTile>`

```vue
<HealthTile name="Search" :value="640" unit="ms p95" :thresholds="{ warn: 300, critical: 900 }" :history="[90, 180, 640]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `number \| null` | required | The figure. `null` or non-finite shows "—". |
| `unit` | `string` | none | After the figure. |
| `history` | `number[]` | none | Recent readings, oldest first; a trace needs two finite ones. |
| `thresholds` | `MonitorThresholds` | none | Works the status out from `value`. |
| `status` | `MonitorStatus` | from `thresholds` | Wins over `thresholds`. |
| `note` | `string` | none | One line under the figure. |

## `<TimeSeries>`

```vue
<TimeSeries title="Checkout latency" :points="points" :baseline="lastWeek" baseline-label="Last week" :limit="300" limit-label="SLO" unit="ms" :step-minutes="5" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `points` | `TimeSeriesPoint[]` | required | `{ label, value }`, oldest first. Renders nothing when none is finite. |
| `baseline` | `number[]` | none | Earlier period; used only when it matches `points` in length and is all finite. |
| `baselineLabel` | `string` | `"earlier"` | Names the baseline. |
| `limit` | `number` | none | Line across the chart; stretches above it are shaded and counted. |
| `limitLabel` | `string` | `"Limit"` | Label on the limit line. |
| `unit` | `string` | `""` | After every value. |
| `stepMinutes` | `number` | none | Minutes between readings; the summary then says how long the limit was crossed. |

Pointer or arrow keys, Home and End read any point. Only keyboard reading is announced.

## `<MetricGauge>`

```vue
<MetricGauge label="CPU" :value="88" unit="%" :thresholds="{ warn: 70, critical: 90 }" note="32 cores" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | What is measured; also the meter's accessible name. |
| `value` | `number` | required | The reading. Non-finite shows "—" and "No data". |
| `min` / `max` | `number` | `0` / `100` | Range of the dial. |
| `unit` | `string` | none | Under the figure. |
| `format` | `(value: number) => string` | rounds | Formats the reading. |
| `thresholds` | `MonitorThresholds` | none | Draws the bands and colours the reading. |
| `note` | `string` | none | Line under the dial. |

## `<ResourceMeters>`

```vue
<ResourceMeters title="Cluster capacity" :lines="lines" is-sorted-by-use />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `lines` | `ResourceLine[]` | required | `{ id, label, used, capacity, unit? }`. |
| `thresholds` | `MonitorThresholds` | `{ warn: 75, critical: 90 }` | In percent of capacity. |
| `isSortedByUse` | `boolean` | `false` | Fullest first. |

## `<ServiceMap>`

```vue
<ServiceMap title="Request path" :nodes="nodes" :links="links" :is-paused="isPaused" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `nodes` | `ServiceNode[]` | required | `{ id, label, status, column, metric? }`; columns run left to right from 0. |
| `links` | `ServiceLink[]` | required | `{ from, to }`: `from` calls `to`. Links to unknown ids are not drawn. |
| `isPaused` | `boolean` | `false` | Stops the traffic. It also stops on its own off screen or in a hidden tab. |

Pointing at or focusing a node highlights its connections.

## `<IncidentTimeline>`

```vue
<IncidentTimeline title="Today" :start-minutes="0" :end-minutes="895" :incidents="incidents" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `startMinutes` | `number` | required | Window start, minutes since midnight; may be negative. |
| `endMinutes` | `number` | required | Window end, shown as "Now". |
| `incidents` | `TimelineIncident[]` | required | `{ id, title, status: "warn" \| "critical", startMinutes, endMinutes? }`. No end means ongoing. |

## `<AlertFeed>`

```vue
<AlertFeed title="Alerts" :alerts="alerts" is-acknowledgeable @acknowledge="markAcknowledged" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `alerts` | `MonitorAlert[]` | required | `{ id, severity: "critical" \| "warn" \| "info", title, source, timeText, isAcknowledged? }`. |
| `isAcknowledgeable` | `boolean` | `false` | Shows an Acknowledge button on each open alert. |
| `emptyText` | `string` | "No alerts. Everything is quiet." | Shown with no alerts. |

- Emits: `acknowledge` with the alert's `id`. The feed does not change the alert; set `isAcknowledged` in your data.
- Differs from React: React shows the button when `onAcknowledge` is passed; Vue needs `is-acknowledgeable`, as Tag does with `is-removable`.
