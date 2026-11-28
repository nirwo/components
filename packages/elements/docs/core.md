# Prism elements: core

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="src/core.js"></script>
```

Every element renders the matching recipe from `packages/html/recipes/core.html` into its own
light DOM. Attributes are kebab-case, properties camelCase. A `json` prop can be set as a
property, as a JSON attribute, or with a child `<script type="application/json" data-prop="name">`.
Hosts are `display: contents` unless noted. `className` and other pass-through HTML attributes of
the React components are not forwarded to the inner element.

## `<pz-scope>`

```html
<pz-scope hue="265"><p>Tideline Studio</p></pz-scope>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `hue` | number | none | Hue in degrees (0-360); sets `--pz-hue` on the host. |
| `scheme` | `light` \| `dark` | none | Forces a colour scheme; unset follows the page. |

Children stay in place. No events. Differs from React: the host is the scope (it gets class `pz`
and is `display: block`), there is no inner `<div>`.

## `<pz-surface>`

```html
<pz-surface tone="sunken"><p>Drafts are only visible to your team.</p></pz-surface>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `raised` \| `sunken` | `raised` | Panel style. |

Children: anything. No events.

## `<pz-spotlight-surface>`

```html
<pz-spotlight-surface><p>Move the pointer across this panel.</p></pz-spotlight-surface>
```

Same attribute and children as `<pz-surface>`. A soft light follows the pointer. No events.

## `<pz-button>`

```html
<pz-button variant="spark">Go live</pz-button>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `primary` \| `spark` \| `quiet` \| `glass` \| `danger` | `primary` | Look. |
| `size` | `md` \| `sm` | `md` | Size. |
| `type` | string | `button` | Native button type; `submit` works inside a form. |
| `disabled` | boolean | `false` | Disables the button (applied in place). |

Children: the label. Events: the native `click` (listen on the host).

## `<pz-badge>`

```html
<pz-badge tone="spark">Live</pz-badge>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `neutral` \| `primary` \| `spark` \| `danger` | `neutral` | Colour. |

Children: the text. No events.

## `<pz-field>`

```html
<pz-field label="Title" hint="Shown in podcast apps." value="Why small teams ship faster"></pz-field>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `hint` | string | none | Help text under the input. |
| `error` | string | none | Replaces the hint and marks the input invalid (`setFieldError`, applied in place). |
| `value` | string | none | Input value; setting it later writes the input in place. |
| `type`, `name`, `placeholder`, `autocomplete` | string | none | Passed to the input. |
| `required`, `disabled` | boolean | `false` | Passed to the input. |

No children. Events: the native `input` and `change`; read the text from `event.target.value`
(the host's `value` is not updated while typing). Differs from React: only the input attributes
listed above are supported, and the input id is always generated.

## `<pz-switch>` and `<pz-checkbox>`

```html
<pz-switch label="Trim silences" checked></pz-switch>
<pz-checkbox label="Contains explicit language" name="explicit"></pz-checkbox>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `checked` | boolean | `false` | State; kept in step with the user's clicks. |
| `disabled`, `required` | boolean | `false` | Passed to the input. |
| `name`, `value` | string | none | Passed to the input, for forms. |

No children. Events: the native `change`; read `host.checked`.

## `<pz-segmented>`

```html
<pz-segmented label="Who can listen" value="members"
  options='[{"value":"public","label":"Public"},{"value":"members","label":"Members"}]'></pz-segmented>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Legend. |
| `options` | json `{ value, label }[]` | required | The choices. |
| `value` | string | first option | Selected value; follows the user's choice. |
| `default-value` | string | none | Used when `value` is absent. |

Events: `pz:valuechange`, detail `{ value }`. Setting `value` from script re-renders and does
not fire the event.

## `<pz-slider>`

```html
<pz-slider label="Loudness target" min="-24" max="-12" value="-16" format="{value} LUFS"></pz-slider>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `min`, `max`, `step` | number | `0`, `100`, `1` | Range. |
| `value` | number | `min` | Current value; follows the drag. |
| `default-value` | number | none | Used when `value` is absent. |
| `format` | string | bare number | Text template for the reading; `{value}` is replaced. |
| `track` | string | none | Any CSS background to replace the filled track. |

Events: `pz:valuechange`, detail `{ value }` (number), while dragging. Differs from React:
`format` is a template string, not a function.

## `<pz-meter>`

```html
<pz-meter label="Storage" value="462" max="500" value-text="462 of 500 MB"></pz-meter>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `value` | number | `0` | The reading. |
| `max` | number | `100` | The limit. |
| `value-text` | string | percentage | Text for the reading. |

`value`, `max` and `value-text` are applied in place with `setMeter`. No events.

## `<pz-dialog>`

```html
<pz-dialog title="Delete episode 48?">
  <pz-button slot="trigger" variant="quiet">Delete episode</pz-button>
  The audio and its listener stats are removed for everyone.
  <pz-button slot="actions" variant="quiet" data-pz-dialog-close>Keep episode</pz-button>
  <pz-button slot="actions" variant="danger" data-pz-dialog-close>Delete episode</pz-button>
</pz-dialog>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | Heading (an `<h2>`) and accessible name. |
| `open` | boolean | `false` | Opens the modal; goes back to `false` whenever it closes. |

Children: default slot is the body, `slot="actions"` the buttons, `slot="trigger"` any element
that opens the dialog on click. Any child with `data-pz-dialog-close` closes it. Events: the
native `close` does not bubble, so listen on `host.querySelector("dialog")` or with a capturing
listener on the host. Differs from React: `onClose` is that native event, and the trigger slot
and `data-pz-dialog-close` are additions. When a trigger or closer is a `<pz-button>`, the
`data-pz-dialog-*` attribute sits on the host rather than the inner button.

## `<pz-dock>`

```html
<pz-dock label="Studio" active-id="episodes">
  <pz-dock-item id="episodes" label="Episodes"><svg aria-hidden="true" ...></svg></pz-dock-item>
  <pz-dock-item id="record" label="Record"><svg aria-hidden="true" ...></svg></pz-dock-item>
</pz-dock>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the bar. |
| `active-id` | string | none | Item marked `aria-current`; follows the user's click. |

Children: `<pz-dock-item id label>` carriers (not elements themselves) whose children are the
22px icon. `label` is required on each. Events: `pz:select`, detail `{ id }`. Differs from React:
items are child tags instead of an `items` prop, because the icon is markup.

## `<pz-prompt-box>`

```html
<pz-prompt-box label="Ask about this episode" placeholder="Draft show notes for episode 48"></pz-prompt-box>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the text area. |
| `placeholder` | string | none | Placeholder text. |
| `send-label` | string | `Send` | Button text. |

Events: `pz:send`, detail `{ text }` (trimmed). Enter sends, Shift+Enter adds a line.

## `<pz-command-palette>`

```html
<pz-command-palette label="Commands" placeholder="Search commands"
  commands='[{"id":"new","label":"New episode","hint":"N"},{"id":"publish","label":"Publish"}]'>
  <pz-button slot="trigger" variant="glass">Open commands</pz-button>
</pz-command-palette>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name. |
| `commands` | json `{ id, label, hint? }[]` | `[]` | The commands. |
| `placeholder` | string | `Type a command` | Input placeholder. |
| `open` | boolean | `false` | Opens the palette; goes back to `false` when it closes. |

Children: optional `slot="trigger"` elements that open it on click. Events: `pz:run`, detail
`{ id }`, then the dialog closes (native `close`, as for `<pz-dialog>`).

## `<pz-orbit-timeline>`

```html
<pz-orbit-timeline label="Episode pipeline" value="edit" size="280"
  steps='[{"id":"record","label":"Record","detail":"Two tracks."},{"id":"edit","label":"Edit"},{"id":"publish","label":"Publish"}]'></pz-orbit-timeline>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the group. |
| `steps` | json `{ id, label, detail? }[]` | required | Steps, clockwise from the top (3 to 8). |
| `value` | string | first step | Selected step id; follows the user's click. |
| `default-value` | string | none | Used when `value` is absent. |
| `size` | number | `300` | Diameter in pixels. |

Events: `pz:valuechange`, detail `{ value }` (the step id).

## `<pz-marquee>`

```html
<pz-marquee duration="36"><pz-badge tone="primary">Pricing</pz-badge><pz-badge tone="primary">Hiring</pz-badge></pz-marquee>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `duration` | number | `30` | Seconds per loop. |
| `gap` | number | `12` | Pixels between items. |

Children: non-interactive content. It is copied once into an `aria-hidden` second group, right
after the first render; children added later are not copied. No events.

## `<pz-bento>` and `<pz-bento-cell>`

```html
<pz-bento columns="6">
  <pz-bento-cell span="4"><pz-surface><p>Episode 48</p></pz-surface></pz-bento-cell>
  <pz-bento-cell><pz-surface tone="sunken"><p>41 minutes</p></pz-surface></pz-bento-cell>
</pz-bento>
```

| Element | Name | Type | Default | Meaning |
| --- | --- | --- | --- | --- |
| `pz-bento` | `columns` | number | `6` | Column count. |
| `pz-bento` | `gap` | number | `20` | Gutter in pixels. |
| `pz-bento-cell` | `span` | number | `2` | Columns the cell takes. |

Children: cells in the bento, anything in a cell. No events.

## `<pz-avatar-stack>`

```html
<pz-avatar-stack label="Guests this season" people='[{"name":"Amara Okafor"},{"name":"Mei Tanaka","src":"mei.jpg"}]'></pz-avatar-stack>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the group. |
| `people` | json `{ name, src? }[]` | `[]` | People; no `src` shows initials. |
| `max` | number | `4` | Faces shown before a "+N" count. |

No children, no events.

## `<pz-spinner>`

```html
<pz-spinner label="Syncing stats"></pz-spinner>
<pz-spinner label="Uploading audio" is-label-visible="false"></pz-spinner>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | `Loading` | What is in progress. |
| `is-label-visible` | `true` \| `false` | `true` | `false` keeps the label for screen readers only. |

No children, no events.

## `<pz-sparkline>`

```html
<pz-sparkline label="Average listening time" values="[41,38,44,52,47,58,63]" format="{value} min"></pz-sparkline>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Caption and start of the spoken summary. |
| `values` | json number[] | required | One or more finite numbers, oldest first. |
| `format` | string | bare number | Text template; `{value}` is replaced. |

New `values` redraw in place with `setSparklineValues`. No events. Differs from React: `format`
is a template string, not a function (so no thousands separators).
