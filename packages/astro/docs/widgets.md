# Widgets

Data panels rendered on the server. Each sits inside a `PrismScope`. Runtime functions are imported
from `@prism/html` (`packages/html/src/widgets.js`) and take the widget's `.pz-widget` element.
Every widget also takes `headingLevel` (`2`-`6`, default `3`) and `class`.

Common differences from React: event callbacks are bubbling `pz:` events; `value` + callback pairs
are an initial prop only; node props are slots.

## `<UptimeBars>`

```astro
<UptimeBars title="Status" uptimePercent={99.82} periodText="over the last 30 days"
  services={[{ id: "player", name: "Episode player", days: ["ok", "degraded", "ok"] }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `uptimePercent` | `number` | required | 0 to 100, printed to two decimals |
| `periodText` | `string` | required | Completes "uptime ..." |
| `services` | `UptimeService[]` | required | `{ id, name, days }`, days oldest first: `"ok" \| "degraded" \| "down"` |
| `emptyText` | `string` | "No services are being monitored yet." | Shown with no services |

Static: no slots, events or script.

## `<LiveCounter>`

```astro
<LiveCounter title="Listening right now" value={1284} unit="people across all episodes" locale="en-US" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `value` | `number` | required | First reading |
| `unit` | `string` | required | What is counted |
| `locale` | `string` | none | Locale for printing numbers |
| `numberFormat` | `Intl.NumberFormatOptions` | none | Number format, server and browser |
| `defaultIsPaused` | `boolean` | `false` | Start paused |
| `announceEveryMs` | `number` | `10000` | How often screen readers hear the value |

- Event: `pz:pausedchange`, detail `{ isPaused }`, when the button is used.
- Runtime: `setLiveCounterValue(widget, number)`, `setLiveCounterPaused(widget, boolean)`.
- Differs from React: `format` is replaced by `locale` + `numberFormat`, because the browser redraws
  the number. No `isPaused` / `onPausedChange`. New readings come through `setLiveCounterValue`.

## `<PlanUsage>`

```astro
<PlanUsage title="This month" planName="Studio plan"
  lines={[{ id: "storage", label: "Audio storage", used: 46.8, limit: 50, unit: "GB" }]}>
  <Fragment slot="action"><Button>Upgrade</Button></Fragment>
</PlanUsage>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `planName` | `string` | none | Badge beside the title |
| `lines` | `PlanUsageLine[]` | required | `{ id, label, used, limit, unit? }` |
| `format` | `(value: number) => string` | `String` | Prints a number, on the server |
| `emptyText` | `string` | "Nothing on this plan is metered." | Shown with no lines |

- Slot: `action` (React's `action` prop), usually an upgrade button.
- Static. To change a meter later: `setMeter(meter, { value, max, valueText })` from the core module.

## `<NotificationStack>`

```astro
<NotificationStack title="Studio inbox"
  items={[{ id: "n1", title: "Mei approved her episode", time: "12 minutes ago", isUnread: true }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `items` | `StackNotification[]` | required | `{ id, title, body?, time, dateTime?, isUnread }`, first render |
| `emptyText` | `string` | "You are all caught up." | Shown when the list is or becomes empty |

- Events: `pz:dismiss`, detail `{ id, item }`; `pz:markallread`, detail `{ count }`.
- Runtime: `pushNotification(widget, { id, title, body, time, dateTime, isUnread })`.
- Differs from React: no `onDismiss` / `onMarkAllRead`; the behaviour removes and marks rows itself.

## `<Leaderboard>`

```astro
<Leaderboard title="Hosts this season" scoreUnit="listens"
  entries={[{ id: "amara", name: "Amara Okafor", score: 61200, movement: 1 }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `entries` | `LeaderboardEntry[]` | required | `{ id, name, score, movement, isViewer? }`, best first |
| `scoreUnit` | `string` | required | Shown as "Ranked by ..." |
| `formatScore` | `(score: number) => string` | `String` | Prints a score, on the server |
| `emptyText` | `string` | "No rankings yet." | Shown with no entries |

Static: no slots, events or script.

## `<RevenueCard>`

```astro
<RevenueCard title="Supporter revenue" defaultValue="30" locale="en-US"
  numberFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
  ranges={[{ value: "30", label: "30 days", amount: 5236, previousAmount: 4610, series: [140, 152, 212] }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `ranges` | `RevenueRange[]` | required | `{ value, label, amount, previousAmount, series }` |
| `defaultValue` | `string` | first range | Range shown at first |
| `locale` | `string` | none | Locale for printing amounts |
| `numberFormat` | `Intl.NumberFormatOptions` | none | Number format, server and browser |
| `rangeLabel` | `string` | "Period" | Label of the range switch |
| `emptyText` | `string` | "No figures for this period yet." | Replaces the chart under two readings |

- Event: `pz:rangechange`, detail `{ value, range }`. The switch also fires `pz:valuechange`.
- Runtime: `selectRevenueRange(widget, value)`; also redraws after you replace `data-pz-ranges`.
- Differs from React: `format` is replaced by `locale` + `numberFormat`; no `value` / `onValueChange`.

## `<ActivityFeed>`

```astro
<ActivityFeed title="Studio activity"
  events={[{ id: "e1", actor: "Priya Nair", action: "published", target: "Episode 47", at: "2026-11-24T07:00:00Z" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `events` | `ActivityEvent[]` | required | `{ id, actor, action, target?, at }`, any order |
| `locale` | `string` | "en-US" | Day and time wording |
| `timeZone` | `string` | "UTC" | Zone for days and times |
| `emptyText` | `string` | "Nothing has happened here yet." | Shown with no events |

Static. Day headings are one level below `headingLevel`.

## `<GoalRings>`

```astro
<GoalRings title="November goals"
  goals={[{ id: "eps", label: "Episodes published", value: 3, target: 4, unit: "episodes" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `goals` | `GoalRing[]` | required | `{ id, label, value, target, unit? }`; the first three are drawn |
| `format` | `(value: number) => string` | `String` | Prints a number, on the server |
| `emptyText` | `string` | "No goals set yet." | Shown with no goals |

Static: no slots, events or script.

## `<Heatmap>`

```astro
<Heatmap title="Daily listens" unit="listens" days={[{ date: "2026-08-31", value: 180 }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading |
| `days` | `HeatmapDay[]` | required | `{ date: "YYYY-MM-DD", value }`, consecutive, oldest first |
| `unit` | `string` | required | What a value counts |
| `steps` | `4 \| 5` | `5` | Intensity steps, including empty |
| `weekStartsOn` | `0 \| 1` | `1` | Sunday or Monday |
| `format` | `(value: number) => string` | `String` | Prints a number, on the server |
| `locale` | `string` | "en-US" | Weekday and date wording |
| `emptyText` | `string` | "No daily figures yet." | Shown with no days |

Static. Includes a per-week table for screen readers.

## `<ChatThread>`

```astro
<ChatThread title="Ask about your show" assistantName="Tideline assistant"
  messages={[{ id: "m1", role: "user", text: "Which episode did best?", time: "10:02" }]}>
  <PromptBox slot="composer" label="Message the assistant" />
</ChatThread>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Panel heading, also names the log |
| `messages` | `ChatMessage[]` | required | `{ id, role: "user" \| "assistant", text, time? }`, first render |
| `isAssistantWriting` | `boolean` | `false` | Start with the writing placeholder |
| `draftText` | `string` | `""` | Partial reply in the placeholder |
| `assistantName` | `string` | "Assistant" | Author name, also for messages added later |
| `userName` | `string` | "You" | Author name, also for messages added later |
| `emptyText` | `string` | "Ask a question to start the conversation." | Shown while the log is empty |

- Slot: `composer` (React's `composer` prop), usually a `PromptBox`.
- Events: none of its own. A `PromptBox` in the slot fires `pz:send`, detail `{ text }`.
- Runtime: `appendChatMessage(widget, { role, text, time })`, `setChatWriting(widget, text | null)`.
- Differs from React: new messages and the writing state after load go through those functions.


## KanbanBoard

Multi-column task board with accessible left/right card movement. Emits `pz:move` (`{ cardId, fromColumnId, toColumnId }`).

- **Props:** `columns: KanbanColumn[]`, `label?: string`
