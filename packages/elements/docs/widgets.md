# Prism elements: widgets

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/widgets.js"></script>
```

Shared by every widget:

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | The panel's heading and accessible name. Missing: `console.error`, nothing renders. |
| `heading-level` / `headingLevel` | number | `3` | Heading level of the title, 2 to 6. |
| `empty-text` / `emptyText` | string | per widget | Shown when the list is empty (not on `pz-live-counter`). |

Lists are JSON props: set the property, write a JSON attribute, or add a child
`<script type="application/json" data-prop="NAME">`. Data shapes are the React ones.

Differs from React everywhere: there is no `className`, and no `format` function. Numbers are
printed with `locale` and `number-format` (JSON options for `Intl.NumberFormat`) instead. With
neither, numbers print as they are; `locale` alone gives that locale's grouping.

## `<pz-uptime-bars>`

```html
<pz-uptime-bars title="Tideline status" uptime-percent="99.82" period-text="over the last 30 days">
  <script type="application/json" data-prop="services">
    [{ "id": "player", "name": "Episode player", "days": ["ok", "degraded", "down", "ok"] }]
  </script>
</pz-uptime-bars>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `uptime-percent` / `uptimePercent` | number | required | Overall uptime, 0 to 100, shown to two decimals. |
| `period-text` / `periodText` | string | required | Completes "uptime ...". |
| `services` | JSON | `[]` | `{ id, name, days }`, days oldest first: `"ok" \| "degraded" \| "down"`. |
| `empty-text` | string | "No services are being monitored yet." | |

No children, no events.

## `<pz-live-counter>`

```html
<pz-live-counter title="Listening right now" value="1284" unit="people across all episodes" locale="en-US"></pz-live-counter>
<script type="module">document.querySelector("pz-live-counter").value = 1291;</script>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | number | required | The reading. Each change is applied in place (`setLiveCounterValue`). |
| `unit` | string | required | What is counted. |
| `is-paused` / `isPaused` | boolean | `false` | Starts paused; changing it pauses or resumes (`setLiveCounterPaused`). Follows the button. |
| `announce-every-ms` / `announceEveryMs` | number | `10000` | How often screen readers hear the value. |
| `locale`, `number-format` / `numberFormat` | string, JSON | none | Number formatting. |

Event: `pz:pausedchange`, detail `{ isPaused }`, when the button is used (not when set from code).
Differs from React: `defaultIsPaused` is folded into `is-paused`, which is never "controlled": the
button always works and the attribute follows it.

## `<pz-plan-usage>`

```html
<pz-plan-usage title="This month on your plan" plan-name="Studio plan">
  <script type="application/json" data-prop="lines">
    [{ "id": "storage", "label": "Audio storage", "used": 46.8, "limit": 50, "unit": "GB" }]
  </script>
  <button slot="action" type="button" class="pz-btn" data-variant="primary" data-size="md">Upgrade</button>
</pz-plan-usage>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `plan-name` / `planName` | string | none | Badge beside the title. |
| `lines` | JSON | `[]` | `{ id, label, used, limit, unit? }`. |
| `locale`, `number-format` | string, JSON | none | Number formatting. |
| `empty-text` | string | "Nothing on this plan is metered." | |

Children: `slot="action"` (React's `action`), usually an upgrade button. No events.

## `<pz-notification-stack>`

```html
<pz-notification-stack title="Studio inbox">
  <script type="application/json" data-prop="items">
    [{ "id": "n1", "title": "Mei approved her episode", "body": "Cleared for Thursday.",
       "time": "12 minutes ago", "dateTime": "2026-11-27T09:48:00Z", "isUnread": true }]
  </script>
</pz-notification-stack>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | JSON | `[]` | `{ id, title, body?, time, dateTime?, isUnread }`. |
| `empty-text` | string | "You are all caught up." | |

Events: `pz:dismiss`, detail `{ id, item }`; `pz:markallread`, detail `{ count }`.
Differs from React: the element is not controlled. It removes dismissed rows and marks rows read
itself, and the `items` property follows (read it back after an event). Assigning `items` with new
notifications in front of the current ones adds them in place (`pushNotification`); any other new
list re-renders.

## `<pz-leaderboard>`

```html
<pz-leaderboard title="Hosts this season" score-unit="listens" locale="en-US">
  <script type="application/json" data-prop="entries">
    [{ "id": "amara", "name": "Amara Okafor", "score": 61200, "movement": 1 },
     { "id": "priya", "name": "Priya Nair", "score": 44310, "movement": -2, "isViewer": true }]
  </script>
</pz-leaderboard>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `entries` | JSON | `[]` | `{ id, name, score, movement, isViewer? }`, best first. |
| `score-unit` / `scoreUnit` | string | required | "Ranked by ...". |
| `locale`, `number-format` | string, JSON | none | Score formatting (React's `formatScore`). |
| `empty-text` | string | "No rankings yet." | |

No children, no events.

## `<pz-revenue-card>`

```html
<pz-revenue-card title="Supporter revenue" value="30" locale="en-US"
                 number-format='{"style":"currency","currency":"USD","maximumFractionDigits":0}'>
  <script type="application/json" data-prop="ranges">
    [{ "value": "7", "label": "7 days", "amount": 1284, "previousAmount": 1190, "series": [162, 171, 158, 190] },
     { "value": "30", "label": "30 days", "amount": 5236, "previousAmount": 4610, "series": [140, 152, 149, 212] }]
  </script>
</pz-revenue-card>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `ranges` | JSON | `[]` | `{ value, label, amount, previousAmount, series }`. |
| `value` | string | first range | The range shown. Changing it switches in place (`selectRevenueRange`). Follows the switch. |
| `default-value` / `defaultValue` | string | none | Starting range when `value` is not set. |
| `range-label` / `rangeLabel` | string | "Period" | Label of the range switch. |
| `locale`, `number-format` | string, JSON | none | Amount formatting. |
| `empty-text` | string | "No figures for this period yet." | |

Events: `pz:rangechange`, detail `{ value, range }` (also fires when `value` is changed from code,
as `selectRevenueRange` does); the switch inside also fires the Segmented's `pz:valuechange`,
detail `{ value }`.

## `<pz-activity-feed>`

```html
<pz-activity-feed title="Studio activity" locale="en-GB" time-zone="UTC">
  <script type="application/json" data-prop="events">
    [{ "id": "e1", "actor": "Priya Nair", "action": "published", "target": "Episode 47", "at": "2026-11-24T07:00:00Z" }]
  </script>
</pz-activity-feed>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `events` | JSON | `[]` | `{ id, actor, action, target?, at }`, any order; shown newest first. |
| `locale` | string | `en-US` | Day headings and times. |
| `time-zone` / `timeZone` | string | `UTC` | Zone for days and times. |
| `empty-text` | string | "Nothing has happened here yet." | |

Day headings are one level below the title. No children, no events.

## `<pz-goal-rings>`

```html
<pz-goal-rings title="November goals" locale="en-US">
  <script type="application/json" data-prop="goals">
    [{ "id": "listens", "label": "Listens this month", "value": 41800, "target": 50000 },
     { "id": "episodes", "label": "Episodes published", "value": 3, "target": 4, "unit": "episodes" }]
  </script>
</pz-goal-rings>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `goals` | JSON | `[]` | `{ id, label, value, target, unit? }`, two or three; more are left out. |
| `locale`, `number-format` | string, JSON | none | Number formatting. |
| `empty-text` | string | "No goals set yet." | |

No children, no events.

## `<pz-heatmap>`

```html
<pz-heatmap title="Daily listens" unit="listens" locale="en-GB">
  <script type="application/json" data-prop="days">
    [{ "date": "2026-11-25", "value": 384 }, { "date": "2026-11-26", "value": 683 }, { "date": "2026-11-27", "value": 372 }]
  </script>
</pz-heatmap>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `days` | JSON | `[]` | `{ date: "YYYY-MM-DD", value }`, consecutive, oldest first. |
| `unit` | string | required | What a value counts. |
| `steps` | number | `5` | Intensity steps, 4 or 5. |
| `week-starts-on` / `weekStartsOn` | number | `1` | 0 Sunday, 1 Monday. |
| `locale` | string | `en-US` for dates | Date wording; when set, also formats the numbers. |
| `number-format` | JSON | none | Number formatting. |
| `empty-text` | string | "No daily figures yet." | |

No children, no events.

## `<pz-chat-thread>`

```html
<pz-chat-thread title="Ask about your show" assistant-name="Tideline assistant">
  <script type="application/json" data-prop="messages">
    [{ "id": "m1", "role": "user", "text": "Which episode did best?", "time": "10:02" }]
  </script>
  <div slot="composer" class="pz-prompt">
    <label class="pz-sr" for="ask">Message the assistant</label>
    <textarea id="ask" rows="1"></textarea>
    <button type="button" class="pz-btn" data-variant="spark" data-size="md" disabled>Send</button>
  </div>
</pz-chat-thread>
<script type="module">
  const thread = document.querySelector("pz-chat-thread");
  thread.addEventListener("pz:send", (event) => {
    thread.messages = [...thread.messages, { id: crypto.randomUUID(), role: "user", text: event.detail.text }];
  });
</script>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `messages` | JSON | `[]` | `{ id, role: "user" \| "assistant", text, time? }`. |
| `is-assistant-writing` / `isAssistantWriting` | boolean | `false` | Shows the writing placeholder (`setChatWriting`). |
| `draft-text` / `draftText` | string | `""` | Partial reply shown while writing; not read out. |
| `assistant-name` / `assistantName` | string | "Assistant" | |
| `user-name` / `userName` | string | "You" | |
| `empty-text` | string | "Ask a question to start the conversation." | |

Children: `slot="composer"` (React's `composer`): a PromptBox recipe block as above, or a
`<pz-prompt-box>`. Events: none of its own; the composer fires `pz:send`, detail `{ text }`.
Assigning `messages` with new messages after the current ones appends them in place
(`appendChatMessage`), so only those are read out; any other new list re-renders the log.


## `<pz-kanban>`

Multi-column task board with accessible left/right move controls. Emits `pz:move` (`{ cardId, fromColumnId, toColumnId }`).

- **Attributes / properties:** `columns` (JSON `KanbanColumn[]`), `label`
