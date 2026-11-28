# Prism elements: overlays

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="@prism/elements/src/overlays.js"></script>
```

Every element must sit inside an element with class `pz`. Attributes are kebab-case, properties
camelCase. A missing required attribute logs a `console.error` and renders nothing.
React's `className` has no counterpart: the host has no box, so style the rendered `.pz-*` class.

## Toasts: `toast()` and `<pz-toast-region>`

Toasts are a function call, as in the HTML build (React: `useToast()`):

```js
import { toast } from "@prism/elements"; // or from ".../src/overlays.js"
toast({ title: "Episode 48 is live", description: "It reaches podcast apps within the hour.", tone: "success" });
toast({ title: "Draft moved to the bin", action: { label: "Undo", onSelect: restore }, duration: 0 });
```

`tone` is `neutral` (default), `success` or `danger`; `duration` is milliseconds, `0` stays until dismissed.

`<pz-toast-region>` is optional and used once per page. It chooses where the stack lives and sets
the defaults (React: `ToastProvider`). Without it the stack is created inside the first `.pz`.

```html
<pz-toast-region label="Notifications"></pz-toast-region>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | `"Notifications"` | Accessible name of the region. |
| `dismiss-label` / `dismissLabel` | string | `"Dismiss"` | Prefix of each close button's name ("Dismiss: title"). |
| `duration` | number | `6000` | Default time on screen in ms. |

No children, no events. Differs from React: it does not wrap the app, and the settings are
page-wide (it calls `configureToasts`). Removing an attribute does not restore a default.
It must come before the first `toast()` call on the page.

## `<pz-alert>`

```html
<pz-alert tone="danger" title="Audio is clipping on track 2">
  Peaks reach 0 dB between 14:32 and 15:10.
  <button slot="actions" type="button" class="pz-btn" data-variant="danger" data-size="sm">Lower the gain</button>
</pz-alert>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | The message heading. |
| `tone` | `neutral` \| `primary` \| `danger` | `neutral` | Colour, default icon and role (`alert` for danger, else `status`). |

Children: default slot is the body; `slot="icon"` replaces the tone's icon (decorative);
`slot="actions"` holds buttons or links. No events.

## `<pz-banner>`

```html
<pz-banner label="Tideline announcement">
  Uploads pause for maintenance this Sunday morning.
  <a slot="action" href="/status">See the maintenance window</a>
</pz-banner>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | `"Announcement"` | Accessible name of the strip as a page region. |
| `is-dismissible` / `isDismissible` | `"false"` or `false` to turn off | `true` | Without it there is no close button. |
| `dismiss-label` / `dismissLabel` | string | `"Dismiss announcement"` | Accessible name of the close button. |

Children: default slot is the announcement (required); `slot="action"` is one link or button.
Events: `pz:dismiss` (bubbles, no detail), fired just before the banner is removed; the host stays
in the page, empty. Differs from React: `onDismiss` is the event, and `is-dismissible` is written
as `is-dismissible="false"` because its default is true.

## `<pz-drawer>`

```html
<button type="button" class="pz-btn" data-pz-drawer-open="episode-details">Edit episode details</button>
<pz-drawer id="episode-details" title="Episode details" close-label="Close episode details">
  <p>Body content.</p>
  <button slot="footer" type="button" class="pz-btn" data-variant="quiet" data-pz-drawer-close>Cancel</button>
  <button slot="footer" type="button" class="pz-btn" data-variant="primary" data-pz-drawer-close>Save details</button>
</pz-drawer>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | Heading of the drawer and its accessible name. |
| `open` | boolean | `false` | Opens or closes the drawer. Cleared when the drawer closes itself. |
| `close-label` / `closeLabel` | string | `"Close"` | Accessible name of the close button. |
| `id` | string | generated | Moves to the inner `<dialog>` so `data-pz-drawer-open="<id>"` triggers find it. |

Children: default slot is the body; `slot="footer"` holds the actions (any with
`data-pz-drawer-close` closes the drawer). Events: `pz:close` (bubbles, no detail) after every
close. Differs from React: `onClose` is the event; you do not have to set `open` back yourself.
Because the `id` moves, `document.getElementById(id)` returns the dialog; reach the host with
`.closest("pz-drawer")`. Set the `id` before the element connects. `openDrawer(dialog)` and
`closeDrawer(dialog)` are exported too. Drive `open` through the attribute or the property, not
both: once the property has been set from script it wins over the attribute. `title`, `open` and `close-label` change in place.

## `<pz-popover>`

```html
<pz-popover label="Who can listen" align="end">
  <p>Episode 48 is open to everyone.</p>
</pz-popover>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Text of the trigger button. |
| `align` | `start` \| `end` | `start` | Edge of the trigger the panel lines up with; flips when there is no room. |
| `variant` | button variant | `quiet` | `data-variant` of the trigger. |
| `size` | button size | `md` | `data-size` of the trigger. |

Children: default slot is the panel; `slot="label"` children replace the `label` text when the
trigger needs rich content. No Prism events: listen for the native `toggle` event on the panel.

## `<pz-skeleton>`

```html
<pz-skeleton variant="circle" width="52"></pz-skeleton>
<pz-skeleton lines="2"></pz-skeleton>
<pz-skeleton variant="block" height="72"></pz-skeleton>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `text` \| `block` \| `circle` | `text` | Shape. |
| `lines` | number | `1` | Lines of the text variant; the last is shorter. |
| `width` | CSS length | by variant | A bare number is pixels. |
| `height` | CSS length | by variant | A bare number is pixels. |

No children, no events. Put `aria-busy="true"` on the parent while it shows.

## `<pz-progress-ring>`

```html
<pz-progress-ring label="Upload progress for episode 49" value="43" max="86" size="112"></pz-progress-ring>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name. |
| `value` | number | required | Clamped to 0..max. |
| `max` | number | `100` | |
| `size` | number | `96` | Diameter in pixels. |
| `format` (property only) | `(value, max) => string` | whole percentage | Text for the centre and for assistive tech. |

No children, no events. `value`, `max` and `format` are applied in place through `setProgress`.

## `<pz-empty-state>`

```html
<pz-empty-state title="No episodes yet" heading-level="3">
  <svg slot="illustration" viewBox="0 0 24 24" width="32" height="32"><!-- ... --></svg>
  Record or upload your first episode and it will appear here.
  <button slot="action" type="button" class="pz-btn" data-variant="primary" data-size="md">Record an episode</button>
</pz-empty-state>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | string | required | The heading. |
| `heading-level` / `headingLevel` | `2` \| `3` \| `4` | `3` | Heading element used for the title. |

Children: default slot is the one sentence (rendered in a `<p>`, so use inline content);
`slot="illustration"` is decorative art; `slot="action"` is the main action. No events.

## `<pz-kbd>`

```html
<pz-kbd>Esc</pz-kbd>
<pz-kbd keys='["Ctrl", "K"]'></pz-kbd>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `keys` | JSON array of strings | none | Keys pressed together; takes precedence over the content. |
| `join-label` / `joinLabel` | string | `"plus"` | What a screen reader says between keys. |

Children: the single key, when `keys` is not set. No events.

## `<pz-copy-button>`

```html
<pz-copy-button value="https://tideline.example/feeds/small-hours.xml" label="Copy feed link"></pz-copy-button>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | string | required | Text that goes to the clipboard. Changes in place. |
| `label` | string | `"Copy"` | Idle button text. |
| `copied-label` / `copiedLabel` | string | `"Copied"` | Shown and announced after a copy. |
| `failed-label` / `failedLabel` | string | `"Could not copy"` | Shown when the browser refuses. |
| `variant` | button variant | `quiet` | `data-variant` of the button. |
| `size` | button size | `md` | `data-size` of the button. |

No children, no events. Clipboard access needs https or localhost. The label returns to idle
after 2 seconds.
