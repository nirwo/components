# Prism for Astro: core

Import each component from `@prism/astro/<Name>.astro`. Everything must sit inside a `PrismScope`.
Events bubble, so `document.addEventListener("pz:valuechange", ...)` works; `event.detail` holds
the data. Runtime functions come from `@prism/html` (`packages/html/src/core.js`). Every
component also takes `class`. There are no `value` + callback pairs: a `defaultValue` style prop
sets the first render and the event reports changes.

## `<PrismScope>`

```astro
<PrismScope hue={200}><slot /></PrismScope>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `hue` | `number` | `265` | OKLCH hue angle, 0 to 360. |
| `scheme` | `"light" \| "dark"` | follows the page | Forces a colour scheme. |
| `style` | `string` | | Extra inline CSS. |

Slots: default. Differs from React: `hue` is always written (React leaves it out when unset) and
only `class` and `style` pass through.

## `<Button>`

```astro
<Button variant="spark">Go live</Button>
<Button href="/start" variant="quiet">Start</Button>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "spark" \| "quiet" \| "glass" \| "danger"` | `"primary"` | Look. |
| `size` | `"md" \| "sm"` | `"md"` | Size. |
| `href` | `string` | | Renders a link with the button look. Unsafe schemes stop the build. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Native type. |

Other button attributes pass through (`disabled`, `id`, `data-pz-dialog-open`...), but only when
there is no `href`. Slots: default. Events: native `click`. Differs from React: `href` is new.

## `<Surface>`

```astro
<Surface tone="sunken"><p>Drafts are only visible to your team.</p></Surface>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `"raised" \| "sunken"` | `"raised"` | Depth. |

Other div attributes pass through. Slots: default.

## `<SpotlightSurface>`

```astro
<SpotlightSurface><p>Move the pointer across this panel.</p></SpotlightSurface>
```

Same props and slot as `Surface`. A light follows the pointer (decorative). No events.

## `<Badge>`

```astro
<Badge tone="spark">Live</Badge>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "primary" \| "spark" \| "danger"` | `"neutral"` | Colour. |

Other span attributes pass through. Slots: default.

## `<Field>`

```astro
<Field label="Title" hint="Shown in podcast apps." name="title" required />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `hint` | `string` | | Help text under the input. |
| `error` | `string` | | Replaces the hint and marks the input invalid. |
| `id` | `string` | generated | Input id; the note id is `<id>-note`. |
| `class` | `string` | | Goes on the wrapper. |

Other input attributes pass through (`type`, `name`, `value`, `required`, `placeholder`...).
Events: native `input` / `change`. Runtime: `setFieldError(field, message | null)`.

## `<Switch>` and `<Checkbox>`

```astro
<Switch label="Trim silences" checked />
<Checkbox label="Contains explicit language" name="explicit" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `class` | `string` | | Goes on the wrapping label. |

Other input attributes pass through (`checked`, `disabled`, `name`, `value`...). Events: native
`change`. Differs from React: two files instead of one `Toggle` module.

## `<Segmented>`

```astro
<Segmented label="Who can listen" options={[{ value: "public", label: "Public" }, { value: "members", label: "Members" }]} defaultValue="members" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend of the group. |
| `options` | `SegmentedOption[]` (`{ value, label }`) | required | The choices. |
| `defaultValue` | `string` | first option | Value selected at first. |

Events: `pz:valuechange` on the fieldset, detail `{ value }`. Runtime: set `.checked` on a radio
and dispatch a bubbling `change`. Differs from React: no `value` / `onValueChange`; not generic.
As in React the radio name is generated, so it is not meant for form submission.

## `<Slider>`

```astro
<Slider label="Loudness target" min={-24} max={-12} defaultValue={-16} format="{value} LUFS" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `min` / `max` / `step` | `number` | `0` / `100` / `1` | Range. |
| `defaultValue` | `number` | `min` | Starting value. |
| `format` | `string` | bare number | Template for the reading; `{value}` is the number. |
| `track` | `string` | | Any CSS background, replacing the filled track. |

Events: `pz:valuechange` on the root, detail `{ value }` (number). Runtime: set `input.value` and
dispatch `input`. Differs from React: `format` is a template string, not a function, because the
browser rewrites the reading on every input; no `value` / `onValueChange`.

## `<Meter>`

```astro
<Meter label="Storage" value={462} max={500} valueText="462 of 500 MB" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `value` | `number` | required | Current reading. |
| `max` | `number` | `100` | The limit. |
| `valueText` | `string` | percentage | Text for the reading. |

At 90% or more it turns to the danger colour and adds ", nearly full". No events. Runtime:
`setMeter(meter, { value, max, valueText })`.

## `<Dialog>`

```astro
<Button data-pz-dialog-open="delete-episode">Delete episode</Button>
<Dialog id="delete-episode" title="Delete episode 48?">
  This cannot be undone.
  <Fragment slot="actions">
    <Button variant="quiet" data-pz-dialog-close="">Keep episode</Button>
    <Button variant="danger" data-pz-dialog-close="">Delete episode</Button>
  </Fragment>
</Dialog>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Heading (an `h2`) that names the dialog. |
| `id` | `string` | generated | Target of `data-pz-dialog-open`. |

Slots: default (body), `actions`. Events: native `close` on the dialog (also for Escape).
Runtime: `dialog.showModal()` / `dialog.close()`. Differs from React: no `open` / `onClose`; it
starts closed and is opened by a `data-pz-dialog-open` element or from script.

## `<Dock>`

```astro
<Dock label="Studio" items={[{ id: "record", label: "Record" }]} activeId="record">
  <svg slot="record" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">...</svg>
</Dock>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the bar. |
| `items` | `DockItem[]` (`{ id, label }`) | required | The buttons. |
| `activeId` | `string` | | Item marked current at first. |

Slots: one per item, named after its `id`, holding the icon. Events: `pz:select` on the nav,
detail `{ id }`. Differs from React: `icon` is a slot, not an item field; no `onSelect`; a click
moves `aria-current` by itself.

## `<PromptBox>`

```astro
<PromptBox label="Ask about this episode" placeholder="Draft show notes for episode 48" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the text area. |
| `placeholder` | `string` | | Placeholder text. |
| `sendLabel` | `string` | `"Send"` | Button text. |

Events: `pz:send` on the root, detail `{ text }` (trimmed); the box then clears. Enter or the
button sends, Shift+Enter adds a line. Differs from React: no `onSend`.

## `<CommandPalette>`

```astro
<Button variant="glass" data-pz-dialog-open="studio-commands">Open commands</Button>
<CommandPalette id="studio-commands" label="Commands" commands={[{ id: "new", label: "New episode", hint: "N" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name. |
| `commands` | `Command[]` (`{ id, label, hint? }`) | required | The actions. |
| `placeholder` | `string` | `"Type a command"` | Input placeholder. |
| `id` | `string` | generated | Target of `data-pz-dialog-open`. |

Events: `pz:run` on the dialog, detail `{ id }`, then it closes; native `close` on every close.
Runtime: `dialog.showModal()`. Differs from React: no `open` / `onClose` / `onRun`.

## `<OrbitTimeline>`

```astro
<OrbitTimeline label="Episode pipeline" steps={[{ id: "record", label: "Record", detail: "Two tracks." }, { id: "edit", label: "Edit" }]} defaultValue="edit" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the group. |
| `steps` | `OrbitStep[]` (`{ id, label, detail? }`) | required | Steps in order; best with 3 to 8. |
| `defaultValue` | `string` | first step | Step selected at first. |
| `size` | `number` | `300` | Diameter in pixels. |

Events: `pz:valuechange` on the root, detail `{ value }` (the step id). Differs from React: no
`value` / `onValueChange`.

## `<Marquee>`

```astro
<Marquee duration={36}>{topics.map((topic) => <Badge tone="primary">{topic}</Badge>)}</Marquee>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `duration` | `number` | `30` | Seconds per loop. |
| `gap` | `number` | `12` | Pixels between items. |

Slots: default, rendered twice (the second copy is `aria-hidden`), so non-interactive content
without ids only. No script.

## `<Bento>` and `<BentoCell>`

```astro
<Bento columns={6}>
  <BentoCell span={4}><Surface><p>Episode 48</p></Surface></BentoCell>
  <BentoCell><Surface tone="sunken"><p>41 minutes</p></Surface></BentoCell>
</Bento>
```

| Component | Prop | Type | Default | Meaning |
| --- | --- | --- | --- | --- |
| `Bento` | `columns` | `number` | `6` | Column count. |
| `Bento` | `gap` | `number` | `20` | Gutter in pixels. |
| `BentoCell` | `span` | `number` | `2` | Columns the cell takes. |
| `BentoCell` | `style` | `string` | | Extra inline CSS (a string, not an object). |

Other div attributes pass through. Slots: default.

## `<AvatarStack>`

```astro
<AvatarStack label="Guests this season" people={[{ name: "Amara Okafor" }, { name: "Mei Tanaka", src: "/mei.jpg" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the group. |
| `people` | `Person[]` (`{ name, src? }`) | required | Faces; initials when there is no photo. |
| `max` | `number` | `4` | Faces shown before a "+N" count. |

## `<Spinner>`

```astro
<Spinner label="Syncing stats" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Loading"` | What is in progress. |
| `isLabelVisible` | `boolean` | `true` | False keeps the text for screen readers only. |

## `<Sparkline>`

```astro
<Sparkline label="Listens per day" values={[820, 910, 1840]} format={(value) => value.toLocaleString("en-US")} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Caption, also the start of the spoken summary. |
| `values` | `number[]` | required | Readings, oldest first. Empty renders nothing. |
| `format` | `(value: number) => string` | `String` | Text for a number; runs on the server. |

Drawn on the server, no script. Runtime: `setSparklineValues(figure, numbers, format)`. Differs
from React: a value that is not a finite number stops the build.
