# Overlays

Messages, sheets, placeholders and small helpers. Import each component from
`@prism/vue/<Name>.vue`; types come from `src/types/overlays.ts`. Everything sits inside `PrismScope`.

## `<ToastProvider>`

```vue
<!-- App.vue -->
<ToastProvider><RouterView /></ToastProvider>

<!-- any component inside it -->
<script setup lang="ts">
import { useToast } from "@prism/vue/composables/useToast";
const showToast = useToast();
</script>
<template>
  <Button @click="showToast({ tone: 'success', title: 'Episode 48 is live' })">Publish</Button>
</template>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Notifications"` | Accessible name of the toast region. |
| `dismissLabel` | `string` | `"Dismiss"` | Prefix of each close button's name ("Dismiss: title"). |
| `duration` | `number` | `6000` | Default time on screen, in milliseconds. |

- Slots: default (the app; rendered beside the region with no wrapper).
- `useToast()` returns `(options: ToastOptions) => void`. It throws
  `useToast must be used inside a <ToastProvider>.` when no provider is above. Call `useToast()` in
  `setup`, and the returned function from event handlers.
- `ToastOptions`: `title`, `description?`, `tone?: "neutral" | "success" | "danger"`,
  `action?: { label, onSelect }` (selecting it also dismisses), `duration?` (ms; `0` stays until dismissed).
- Timers pause while the stack is hovered or focused. Danger toasts get `role="alert"`.
- Differs from React: `class` and other attributes land on the toast region (as `className` does),
  because the component has two root nodes. `useToast` is a composable using provide/inject.

## `<Alert>`

```vue
<Alert tone="danger" title="Audio is clipping on track 2">
  Lower the gain or re-record that section.
  <template #actions><Button size="sm" variant="danger">Lower the gain</Button></template>
</Alert>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `tone` | `"neutral" \| "primary" \| "danger"` | `"neutral"` | Danger is `role="alert"`; the others `role="status"`. |
| `title` | `string` | required | The headline. |

- Slots: default (body), `icon` (replaces the tone's icon; decorative), `actions`.
- Differs from React: `children`, `icon` and `actions` are slots.

## `<Banner>`

```vue
<Banner label="Tideline announcement" @dismiss="remember">
  Uploads pause for maintenance this Sunday morning.
  <template #action><a href="/status">See the maintenance window</a></template>
</Banner>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Announcement"` | Accessible name of the strip as a page region. |
| `isDismissible` | `boolean` | `true` | Set to false for announcements people must not hide. |
| `dismissLabel` | `string` | `"Dismiss announcement"` | Accessible name of the close button. |

- Emits: `dismiss` (no payload), after the banner hides itself.
- Slots: default (the announcement), `action`.
- Differs from React: `onDismiss` is the `dismiss` event; `action` is a slot.

## `<Drawer>`

```vue
<Button @click="isOpen = true">Edit episode details</Button>
<Drawer v-model:open="isOpen" title="Episode details" close-label="Close episode details">
  <p>Body</p>
  <template #footer><Button @click="isOpen = false">Save details</Button></template>
</Drawer>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | Heading of the sheet; also names the dialog. |
| `closeLabel` | `string` | `"Close"` | Accessible name of the close button. |

- v-model: `v-model:open` (`boolean`, default `false`). Asked to be false by the close button, Escape and a
  click on the backdrop. A bound value always wins: user input only emits `update:open`, and what shows changes only when the parent changes the value.
- Emits: `close` (no payload) on every close of the native dialog, including after you set `open` to false.
- Slots: default (body), `footer`.
- Focus moves into the drawer and returns to the opener, as the native `<dialog>` does.
- Differs from React: `open` + `onClose` became `v-model:open` plus the `close` event, so the
  drawer closes itself without a handler.

## `<Popover>`

```vue
<Popover label="Who can listen" align="end">
  <p>Episode 48 is open to everyone.</p>
</Popover>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | none | Text of the trigger button. |
| `align` | `"start" \| "end"` | `"start"` | Edge of the trigger the panel lines up with; flips when there is no room. |
| `variant` | Button variant | `"quiet"` | Look of the trigger. |
| `size` | `"md" \| "sm"` | `"md"` | Size of the trigger. |

- Slots: default (panel content), `label` (rich trigger content; wins over the prop).
- No v-model: opening, Escape, click outside and focus return are native (`popover="auto"`).
- Emits: `toggle` (`{ isOpen }`) after the panel opens or closes. Listen with `@toggle` on the component.
- Differs from React: `label` is a string prop plus a `#label` slot.

## `<Skeleton>`

```vue
<div :aria-busy="isLoading">
  <Skeleton variant="circle" :width="52" />
  <Skeleton :lines="2" />
</div>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `variant` | `"text" \| "block" \| "circle"` | `"text"` | Lines of copy, a card or image, or an avatar. |
| `lines` | `number` | `1` | Lines for the text variant; the last is shorter. |
| `width` | `number \| string` | none | Any CSS length; numbers are pixels. |
| `height` | `number \| string` | none | Any CSS length; numbers are pixels. |

No v-model, emits or slots. Same as React.

## `<ProgressRing>`

```vue
<ProgressRing label="Upload progress" :value="43" :max="86" :size="112" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name. |
| `value` | `number` | required | Clamped to 0..max. |
| `max` | `number` | `100` | Values of 0 or less count as 1. |
| `size` | `number` | `96` | Diameter in pixels. |
| `format` | `(value, max) => string` | whole percentage | Text for the centre and for assistive tech. |

No v-model, emits or slots. Same as React.

## `<EmptyState>`

```vue
<EmptyState title="No episodes yet" :heading-level="2">
  <template #illustration><MicrophoneIcon /></template>
  Record or upload your first episode and it will appear here.
  <template #action><Button>Record an episode</Button></template>
</EmptyState>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `title` | `string` | required | The heading. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | Heading level for the title, to fit the page outline. |

- Slots: default (one sentence), `illustration` (decorative, hidden from assistive tech), `action`.
- Differs from React: the three node props are slots.

## `<Kbd>`

```vue
<Kbd>Esc</Kbd>
<Kbd :keys="['Ctrl', 'K']" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `keys` | `ReadonlyArray<string>` | none | Keys pressed together, in order. Takes precedence over the slot. |
| `joinLabel` | `string` | `"plus"` | What a screen reader says between keys. |

- Slots: default (a single key). Same as React otherwise.

## `<CopyButton>`

```vue
<CopyButton value="https://tideline.example/feeds/small-hours.xml" label="Copy feed link" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | required | The text that goes to the clipboard. |
| `label` | `string` | `"Copy"` | Idle label. |
| `copiedLabel` | `string` | `"Copied"` | Shown for 2 seconds after a copy. |
| `failedLabel` | `string` | `"Could not copy"` | Shown when the browser refuses clipboard access. |
| `variant` | Button variant | `"quiet"` | Look of the button. |
| `size` | `"md" \| "sm"` | `"md"` | Size of the button. |

No v-model, emits or slots. Clipboard access needs https or localhost. Same as React.
