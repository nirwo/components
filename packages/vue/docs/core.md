# Prism for Vue: core

Import each component from `packages/vue/src/<Name>.vue` and the types from
`packages/vue/src/types/core.ts`. Everything must sit inside a `PrismScope`. `class`, `style`,
native attributes and listeners fall through to the root element unless a section says otherwise.

## `PrismScope`

```vue
<PrismScope :hue="265" scheme="dark"><Button>Publish</Button></PrismScope>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `hue` | `number` | `265` | OKLCH hue angle, 0 to 360. Every colour inside derives from it. |
| `scheme` | `"light" \| "dark"` | follows the page | Forces a scheme. |

Slots: default. Differs from React: `hue` defaults to 265 instead of being left unset.

## `Button`

```vue
<Button variant="spark" @click="goLive">Go live</Button>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "spark" \| "quiet" \| "glass" \| "danger"` | `"primary"` | Look. |
| `size` | `"md" \| "sm"` | `"md"` | Size. |
| `href` | `string` | none | Renders a link with the same look. Unsafe schemes are refused. |

Slots: default. `disabled`, `type` and `@click` fall through. Differs from React: `href` is extra.

## `Surface`

```vue
<Surface tone="sunken"><p>Drafts are only visible to your team.</p></Surface>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `"raised" \| "sunken"` | `"raised"` | Raised panel or inset well. |

Slots: default.

## `SpotlightSurface`

```vue
<SpotlightSurface><p>Move the pointer across this panel.</p></SpotlightSurface>
```

Same prop and slot as `Surface`. A soft light follows the pointer; decorative only.

## `Badge`

```vue
<Badge tone="spark">Live</Badge>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "primary" \| "spark" \| "danger"` | `"neutral"` | Colour. |

Slots: default.

## `Field`

```vue
<Field v-model="title" label="Title" hint="Shown in podcast apps." :error="titleError" name="title" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `hint` | `string` | none | Help text under the input. |
| `error` | `string` | none | Replaces the hint and marks the input invalid. |
| `id` | `string` | generated | Id of the input. |
| `defaultValue` | `string` | `""` | Text at first when `v-model` is not bound. |

v-model: the text (`string`), optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. `class` and `style` go to the wrapper; every other
attribute and listener (`type`, `name`, `placeholder`, `required`, `@blur`) goes to the input.
Differs from React: `value` / `onChange` become `v-model`.

## `Switch`

```vue
<Switch v-model="isTrimming" label="Trim silences" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `defaultChecked` | `boolean` | `false` | Checked at first when `v-model` is not bound. |

v-model: checked (`boolean`), optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. `class` and `style` go to the label; other attributes
(`name`, `disabled`) go to the input. Differs from React: `checked` / `onChange` become `v-model`.

## `Checkbox`

```vue
<Checkbox v-model="isExplicit" label="Contains explicit language" name="explicit" />
```

Same props, v-model and attribute rules as `Switch`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. Use it for a choice submitted with a form.

## `Segmented`

```vue
<Segmented v-model="visibility" label="Who can listen" :options="[{ value: 'public', label: 'Public' }, { value: 'members', label: 'Members' }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend of the group. |
| `options` | `SegmentedOption<T>[]` (`{ value, label }`) | required | The choices. |
| `defaultValue` | `T` | first option | Chosen at first when `v-model` is not bound. |

v-model: the chosen `value`, optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. Arrow keys move the selection. The component is generic
over the option values.

## `Slider`

```vue
<Slider v-model="loudness" label="Loudness target" :min="-24" :max="-12" :format="(value) => `${value} LUFS`" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `min` / `max` / `step` | `number` | `0` / `100` / `1` | Range. |
| `defaultValue` | `number` | `min` | Number at first when `v-model` is not bound. |
| `format` | `(value: number) => string` | `String` | Text shown and announced. |
| `track` | `string` | none | Any CSS background, to replace the filled track. |

v-model: the number, optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.

## `Meter`

```vue
<Meter label="Storage" :value="462" :max="500" value-text="462 of 500 MB" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `value` | `number` | required | Current reading. |
| `max` | `number` | `100` | Limit. |
| `valueText` | `string` | percentage | Text for the reading. |

At 90% and above it turns to the danger colour and adds ", nearly full".

## `Dialog`

```vue
<Dialog v-model:open="isOpen" title="Delete episode 48?">
  This cannot be undone.
  <template #actions><Button variant="danger" @click="isOpen = false">Delete episode</Button></template>
</Dialog>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Heading, also the accessible name. |

v-model:open: `boolean`. A bound value always wins: user input only emits `update:open`, and what shows changes only when the parent changes the value. Emits: `close` (no payload) when the dialog closes, including with
Escape. Slots: default (body), `actions`. Differs from React: `open` + `onClose` become
`v-model:open` + `close`; `:open` with `@close` also works.

## `Dock`

```vue
<Dock label="Studio" :items="[{ id: 'record', label: 'Record' }]" :active-id="activeId" @select="activeId = $event">
  <template #record><svg aria-hidden="true">...</svg></template>
</Dock>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the bar. |
| `items` | `DockItem[]` (`{ id, label }`) | required | The buttons. |
| `activeId` | `string` | none | Id of the current item. |

Emits: `select` (the item's `id`). Slots: one per item, named after its `id`, receiving
`{ item }`, for the icon. Differs from React: the `icon` field of an item is a slot.

## `PromptBox`

```vue
<PromptBox label="Ask about this episode" placeholder="Draft show notes" @send="ask" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the text area. |
| `placeholder` | `string` | none | Placeholder text. |
| `sendLabel` | `string` | `"Send"` | Text of the button. |

Emits: `send` (the trimmed text). Enter sends, Shift+Enter adds a line.

## `CommandPalette`

```vue
<CommandPalette v-model:open="isOpen" label="Commands" :commands="[{ id: 'new', label: 'New episode', hint: 'N' }]" @run="runCommand" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name. |
| `commands` | `Command[]` (`{ id, label, hint? }`) | required | The actions. |
| `placeholder` | `string` | `"Type a command"` | Placeholder of the search input. |

v-model:open: `boolean`. A bound value always wins: user input only emits `update:open`, and what shows changes only when the parent changes the value. Emits: `run` (the command's `id`), then `close` (no payload) whenever
the palette closes. Arrow keys move, Enter runs, Escape closes. Opening it from a shortcut is up
to the page.

## `OrbitTimeline`

```vue
<OrbitTimeline v-model="step" label="Episode pipeline" :steps="[{ id: 'record', label: 'Record', detail: 'Two tracks.' }]" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the group. |
| `steps` | `OrbitStep[]` (`{ id, label, detail? }`) | required | Steps in order, clockwise from the top. 3 to 8 works best. |
| `defaultValue` | `string` | first step | Chosen at first when `v-model` is not bound. |
| `size` | `number` | `300` | Diameter in pixels. |

v-model: the chosen step's `id`, optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.

## `Marquee`

```vue
<Marquee :duration="36"><Badge v-for="topic in topics" :key="topic">{{ topic }}</Badge></Marquee>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `duration` | `number` | `30` | Seconds for one full loop. |
| `gap` | `number` | `12` | Pixels between items. |

Slots: default, rendered twice (the copy is hidden from assistive technology), so non-interactive
content only.

## `Bento`

```vue
<Bento :columns="6">
  <BentoCell :span="4"><Surface>Episode 48</Surface></BentoCell>
  <BentoCell><Surface>41 minutes</Surface></BentoCell>
</Bento>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `columns` | `number` | `6` | Columns of the grid. |
| `gap` | `number` | `20` | Pixels between cells. |

Slots: default, for `BentoCell`s.

## `BentoCell`

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `span` | `number` | `2` | Columns the cell covers. |

Slots: default. Differs from React: it has its own file instead of living in `Bento`.

## `AvatarStack`

```vue
<AvatarStack label="Guests this season" :people="[{ name: 'Amara Okafor' }, { name: 'Mei Tanaka', src: '/mei.jpg' }]" :max="4" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name of the list. |
| `people` | `Person[]` (`{ name, src? }`) | required | People in order. Without `src`, initials are shown. |
| `max` | `number` | `4` | Faces shown before a "+N" count. |

## `Spinner`

```vue
<Spinner label="Syncing stats" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Loading"` | What is in progress. |
| `isLabelVisible` | `boolean` | `true` | `false` keeps the label for screen readers only. |

## `Sparkline`

```vue
<Sparkline label="Listens per day" :values="[820, 910, 1840]" :format="(value) => value.toLocaleString('en-US')" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Caption and start of the accessible summary. |
| `values` | `number[]` | required | Readings, oldest first. Empty renders nothing. |
| `format` | `(value: number) => string` | `String` | Text for the latest, low and high readings. |
