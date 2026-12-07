# Widgets

Data-driven panels. Each is one `pz-surface pz-widget` group labelled by its title; `class` and
other attributes fall through to that root. Every widget re-renders when its props change.
Types are exported from `src/types/widgets.ts`. All widgets share two props, left out of the
tables below:

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Heading text, also the group's accessible name. |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | `3` | Heading tag for the title. |

`format`-style props are functions from a number to the text to show; they default to `String`.

## `<UptimeBars>`

```vue
<UptimeBars title="Status" :uptime-percent="99.82" period-text="over the last 30 days" :services="services" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `uptimePercent` | `number` | required | Measured uptime, 0 to 100. Shown with two decimals. |
| `periodText` | `string` | required | Completes "uptime ...". |
| `services` | `UptimeService[]` | required | `{ id, name, days }`, days oldest first: `"ok" \| "degraded" \| "down"`. |
| `emptyText` | `string` | "No services are being monitored yet." | Shown when `services` is empty. |

No v-model, emits or slots. Same as React.

## `<LiveCounter>`

```vue
<LiveCounter v-model:is-paused="isPaused" title="Listening now" :value="listeners" unit="people" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `number` | required | The current reading. Pass a new value whenever it changes. |
| `unit` | `string` | required | What is being counted. |
| `format` | `(value: number) => string` | `String` | Formats the reading and the change. |
| `defaultIsPaused` | `boolean` | `false` | Starting state when `v-model:is-paused` is not bound. |
| `announceEveryMs` | `number` | `10000` | Screen readers hear the value at most this often. |

- v-model: `v-model:is-paused` (`boolean`), optional. A bound value always wins: user input only emits `update:isPaused`, and what shows changes only when the parent changes the value. Emits `update:isPaused` on every toggle.
- Differs from React: `isPaused` + `onPausedChange` became `v-model:is-paused`. The announcement
  clock starts on mount, so nothing ticks during server rendering.

## `<PlanUsage>`

```vue
<PlanUsage title="This month" plan-name="Studio plan" :lines="lines">
  <template #action><Button>Upgrade</Button></template>
</PlanUsage>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `planName` | `string` | none | Badge beside the title. |
| `lines` | `PlanUsageLine[]` | required | `{ id, label, used, limit, unit? }`. |
| `format` | `(value: number) => string` | `String` | Formats `used` and `limit`. |
| `emptyText` | `string` | "Nothing on this plan is metered." | Shown when `lines` is empty. |

- Slots: `action` (usually an upgrade button; its wrapper is left out when empty).
- Differs from React: the `action` node prop is the `#action` slot. The meters are rendered
  inline with Meter's markup rather than through the Meter component.

## `<NotificationStack>`

```vue
<NotificationStack title="Inbox" :items="items" @dismiss="remove" @mark-all-read="readAll" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `StackNotification[]` | required | `{ id, title, body?, time, dateTime?, isUnread }`. |
| `emptyText` | `string` | "You are all caught up." | Shown when `items` is empty. |

- Emits: `dismiss` (`id: string`); `markAllRead` (no payload, only while something is unread).
- The caller owns the list: remove the item on `dismiss`. Focus moves to the next row's dismiss
  button (or the previous one, or the title) before the event fires.
- Differs from React: `onDismiss` / `onMarkAllRead` became emits.

## `<Leaderboard>`

```vue
<Leaderboard title="Hosts this season" :entries="entries" score-unit="listens" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `entries` | `LeaderboardEntry[]` | required | `{ id, name, score, movement, isViewer? }`, best first. |
| `scoreUnit` | `string` | required | What the score counts. |
| `formatScore` | `(score: number) => string` | `String` | Formats each score. |
| `emptyText` | `string` | "No rankings yet." | Shown when `entries` is empty. |

No v-model, emits or slots. Same as React.

## `<RevenueCard>`

```vue
<RevenueCard v-model="period" title="Supporter revenue" :ranges="ranges" :format="dollars" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `ranges` | `RevenueRange[]` | required | `{ value, label, amount, previousAmount, series }`. |
| `defaultValue` | `string` | first range | Selected range when `v-model` is not bound. |
| `format` | `(amount: number) => string` | `String` | Formats amounts. |
| `rangeLabel` | `string` | "Period" | Visible label of the range switch. |
| `emptyText` | `string` | "No figures for this period yet." | Shown when the series has fewer than two points. |

- v-model: the selected range's `value` (`string`), optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. Arrow keys move the selection.
- Differs from React: `value` + `onValueChange` became `v-model`. The range switch is rendered
  inline with Segmented's markup rather than through the Segmented component.

## `<ActivityFeed>`

```vue
<ActivityFeed title="Studio activity" :events="events" locale="en-GB" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `events` | `ActivityEvent[]` | required | `{ id, actor, action, target?, at }`, `at` in ISO 8601. Any order. |
| `locale` | `string` | `"en-US"` | Locale for day headings and times. |
| `timeZone` | `string` | `"UTC"` | Zone for days and times. Fixed so server and browser agree. |
| `emptyText` | `string` | "Nothing has happened here yet." | Shown when `events` is empty. |
| `undatedLabel` | `string` | "Date unknown" | Heading for events whose `at` is not a readable date; they come last and show `at` as written. |

No v-model, emits or slots. Day headings are one level below `headingLevel`. Same as React.

## `<GoalRings>`

```vue
<GoalRings title="November goals" :goals="goals" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `goals` | `GoalRing[]` | required | `{ id, label, value, target, unit? }`. Only the first three are drawn. |
| `format` | `(value: number) => string` | `String` | Formats `value` and `target`. |
| `emptyText` | `string` | "No goals set yet." | Shown when `goals` is empty. |

No v-model, emits or slots. Same as React.

## `<Heatmap>`

```vue
<Heatmap title="Daily listens" :days="days" unit="listens" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `days` | `HeatmapDay[]` | required | `{ date: "YYYY-MM-DD", value }`, consecutive, oldest first. Days with an unreadable date are skipped. |
| `unit` | `string` | required | What a value counts. |
| `steps` | `4 \| 5` | `5` | Intensity steps, including the empty one. |
| `weekStartsOn` | `0 \| 1` | `1` | 0 starts weeks on Sunday, 1 on Monday. |
| `format` | `(value: number) => string` | `String` | Formats values. |
| `locale` | `string` | `"en-US"` | Locale for weekday and date labels. |
| `emptyText` | `string` | "No daily figures yet." | Shown when `days` is empty. |

No v-model, emits or slots. The per-week table for screen readers sits in `<div class="pz-sr">`.
Same as React.

## `<ChatThread>`

```vue
<ChatThread title="Ask about your show" :messages="messages" :is-assistant-writing="isWriting" :draft-text="draft">
  <template #composer><PromptBox label="Message the assistant" @send="send" /></template>
</ChatThread>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `messages` | `ChatMessage[]` | required | `{ id, role: "user" \| "assistant", text, time? }`. |
| `isAssistantWriting` | `boolean` | `false` | Shows a placeholder reply with a blinking caret. |
| `draftText` | `string` | `""` | Partial reply shown while writing; not read out. |
| `assistantName` | `string` | "Assistant" | Name above the assistant's messages. |
| `userName` | `string` | "You" | Name above the user's messages. |
| `emptyText` | `string` | "Ask a question to start the conversation." | Shown with no messages. |

- Slots: `composer` (the message input; its wrapper is left out when empty).
- The log scrolls to its end on mount and whenever a message, the writing state or the draft changes.
- Differs from React: the `composer` node prop is the `#composer` slot.


## KanbanBoard

Multi-column task board with column counts, tone tags, and accessible left/right card movement.

- **Props:** `columns: KanbanColumn[]`, `label?: string`
- **Emits:** `move({ cardId, fromColumnId, toColumnId })`
