# Overlays

Messages, panels and small status pieces. All of them must sit inside `<PrismScope>`.
Runtime functions come from `@prism/html` and are called from a `<script>` in the page.

## `<Alert>`

```astro
<Alert tone="danger" title="Audio is clipping on track 2">
  Lower the gain or re-record that section.
  <Fragment slot="actions"><Button variant="danger" size="sm">Lower the gain</Button></Fragment>
</Alert>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | The message in one line. |
| `tone` | `"neutral" \| "primary" \| "danger"` | `"neutral"` | Colour and icon. Danger renders `role="alert"`, the others `role="status"`. |
| `class` | `string` | | Extra class on the root. |

Slots: default (body), `icon` (replaces the tone's icon, decorative), `actions`.
No script, no events. Differs from React: `children`, `icon`, `actions` are slots.

## `<Banner>`

```astro
<Banner label="Tideline announcement">
  Uploads pause for maintenance this Sunday morning.
  <a slot="action" href="/status">See the maintenance window</a>
</Banner>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Announcement"` | Accessible name of the strip as a page region. |
| `isDismissible` | `boolean` | `true` | `false` leaves out the close button. |
| `dismissLabel` | `string` | `"Dismiss announcement"` | Accessible name of the close button. |
| `class` | `string` | | Extra class on the root. |

Slots: default (the announcement), `action` (one link or button).
Events: `pz:dismiss` on the banner (bubbles, no detail), fired just before it is removed.
Differs from React: no `onDismiss`; listen for `pz:dismiss` on a parent.

## `<Drawer>`

```astro
<Button data-pz-drawer-open="episode-details">Edit episode details</Button>
<Drawer id="episode-details" title="Episode details" closeLabel="Close episode details">
  <p>Body content.</p>
  <Fragment slot="footer">
    <Button variant="quiet" data-pz-drawer-close>Cancel</Button>
    <Button data-pz-drawer-close>Save details</Button>
  </Fragment>
</Drawer>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Heading of the drawer and its accessible name. |
| `id` | `string` | generated | Id of the dialog, for `data-pz-drawer-open="<id>"` triggers. |
| `open` | `boolean` | `false` | Opens the drawer as a modal as soon as the page's script runs. |
| `closeLabel` | `string` | `"Close"` | Accessible name of the close button. |
| `class` | `string` | | Extra class on the dialog. |

Slots: default (body), `footer`.
Events: `pz:close` on the dialog (bubbles, no detail) after every close. It does not say which
button was used, so give Save its own click listener.
Runtime: `openDrawer(dialog)`, `closeDrawer(dialog)`. Any element inside with
`data-pz-drawer-close` closes it, as do Escape and a backdrop click.

Differs from React: no `onClose`; `open` is the first render only.

## `<Popover>`

```astro
<Popover label="Who can listen" align="end">
  <p>Episode 48 is open to everyone.</p>
</Popover>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | | Text of the trigger button. |
| `align` | `"start" \| "end"` | `"start"` | Edge of the trigger the panel lines up with. Flips when there is no room. |
| `variant` | Button variant | `"quiet"` | Look of the trigger. |
| `size` | `"md" \| "sm"` | `"md"` | Size of the trigger. |
| `class` | `string` | | Extra class on the wrapper. |

Slots: default (panel content), `label` (trigger content with markup; replaces the prop).
Events: none from Prism. Listen for the native `toggle` event on the panel.
Differs from React: `label` is a string prop or a slot instead of a node prop.

## `<Skeleton>`

```astro
<div aria-busy="true">
  <Skeleton variant="circle" width={52} />
  <Skeleton lines={2} />
</div>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `"text" \| "block" \| "circle"` | `"text"` | Lines of copy, a card or image, an avatar. |
| `lines` | `number` | `1` | Lines for the text variant. The last of several is shorter. |
| `width` | `number \| string` | | Any CSS length. Numbers are pixels. |
| `height` | `number \| string` | | Any CSS length. Numbers are pixels. |
| `class` | `string` | | Extra class on the root. |

No slots, script or events. Same as React.

## `<ProgressRing>`

```astro
<ProgressRing id="upload-ring" label="Upload progress for episode 49" value={43} max={86} size={112} />

<script>
  import { setProgress } from "@prism/html";
  const ring = document.getElementById("upload-ring");
  if (ring) setProgress(ring, 64.5);
</script>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name. |
| `value` | `number` | required | Clamped to 0..`max`. |
| `max` | `number` | `100` | |
| `size` | `number` | `96` | Diameter in pixels. |
| `format` | `(value, max) => string` | whole percentage | Text for the centre and for assistive tech. Runs on the server. |
| `id` | `string` | | Lets a page script find the ring. |
| `class` | `string` | | Extra class on the root. |

No slots, script or events.
Runtime: `setProgress(ring, value, { max?, format? })`. A custom `format` is not kept by the page:
pass it to `setProgress` again.
Differs from React: adds `id`.

## `<EmptyState>`

```astro
<EmptyState title="No episodes yet">
  Record or upload your first episode and it will appear here.
  <Fragment slot="action"><Button>Record an episode</Button></Fragment>
</EmptyState>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | |
| `headingLevel` | `2 \| 3 \| 4` | `3` | Heading tag of the title. |
| `class` | `string` | | Extra class on the root. |

Slots: default (one sentence, rendered inside a `<p>`: text and inline markup only),
`illustration` (decorative, hidden from assistive tech), `action`.
No script, no events. Differs from React: the node props are slots.

## `<Kbd>`

```astro
<Kbd>Esc</Kbd>
<Kbd keys={["Ctrl", "K"]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `keys` | `ReadonlyArray<string>` | | Keys pressed together, in order. Takes precedence over the slot. |
| `joinLabel` | `string` | `"plus"` | What a screen reader says between keys. |
| `class` | `string` | | Extra class on the root. |

Slots: default (a single key). No script, no events. Same as React.

## `<CopyButton>`

```astro
<CopyButton value="https://tideline.example/feeds/small-hours.xml" label="Copy feed link" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | required | The text that goes to the clipboard. |
| `label` | `string` | `"Copy"` | Idle label. |
| `copiedLabel` | `string` | `"Copied"` | Shown for 2 seconds after a copy. |
| `failedLabel` | `string` | `"Could not copy"` | Shown when the browser refuses clipboard access. |
| `variant` | Button variant | `"quiet"` | |
| `size` | `"md" \| "sm"` | `"md"` | |
| `class` | `string` | | Extra class on the wrapper. |

No slots, no events. The script sets `data-state` (`idle`, `copied`, `failed`) on the wrapper.
Clipboard access needs https or localhost. Same props as React.

## Toasts: `toast()` and `<ToastRegion>`

There is no `ToastProvider` or `useToast`. Call `toast()` from a script in the page:

```astro
<Button id="publish">Publish episode</Button>

<script>
  import { toast } from "@prism/html";

  document.getElementById("publish")?.addEventListener("click", () => {
    toast({ tone: "success", title: "Episode 48 is live", description: "It reaches podcast apps within the hour." });
  });
</script>
```

`toast(options)`:

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | |
| `description` | `string` | | |
| `tone` | `"neutral" \| "success" \| "danger"` | `"neutral"` | Danger toasts get `role="alert"`. |
| `action` | `{ label, onSelect }` | | One follow-up, e.g. Undo. Selecting it also dismisses the toast. |
| `duration` | `number` | `6000` | Milliseconds. `0` keeps it until dismissed. |

`configureToasts({ label, dismissLabel, duration })` changes the defaults that `ToastProvider`
took as props. Timers pause while the stack is hovered or focused. No events.

The stack is created inside the first `.pz` element on first use, so no markup is needed.
`<ToastRegion />` is optional: render it once per page, inside `<PrismScope>`, to choose where the
region lives or to name it on the server.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Notifications"` | Accessible name of the region. |
| `class` | `string` | | Extra class on the region. |
