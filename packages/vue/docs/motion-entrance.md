# Prism for Vue: motion, entrance

Import each component from `packages/vue/src/<Name>.vue` and the types from
`packages/vue/src/types/motion-entrance.ts`. Everything must sit inside a `PrismScope`. `class`,
`style`, native attributes and listeners fall through to the root element.

All five render their full content on the server and without script. Under
`prefers-reduced-motion: reduce` the final state shows at once.

## `Reveal`

```vue
<Reveal as="ul" stagger>
  <li>Silence, found for you</li>
  <li>One loudness for every voice</li>
</Reveal>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `string` | `"div"` | Element to render (`ul`, `section`, `li`...). |
| `variant` | `"rise" \| "fade" \| "blur" \| "scale"` | `"rise"` | How the content arrives. |
| `stagger` | `boolean \| number` | `false` | Animate each direct child in turn. A number is the gap in milliseconds. |
| `delay` | `number` | `0` | Milliseconds before a timed entrance. Ignored where the entrance is linked to scroll. |
| `once` | `boolean` | `true` | Reveal once and stay. When false the content leaves again as it scrolls out. |

Slots: default. With `stagger`, each piece must be an element, not a text node. Same as React.

## `SplitText`

```vue
<SplitText as="h1" by="word" text="Cut the silence. Keep the conversation." />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `text` | `string` | required | Plain text. Read out once as a whole; the animated pieces are hidden from assistive tech. |
| `as` | `"h1"` to `"h6"`, `"p"`, `"span"`, `"div"` | `"h2"` | Element to render. |
| `by` | `"word" \| "char" \| "line"` | `"word"` | What arrives one after another. Lines follow the real wrapping. |
| `stagger` | `number` | kit default | Milliseconds between pieces. |
| `delay` | `number` | `0` | Milliseconds before the first piece. |
| `once` | `boolean` | `true` | Play once. When false it plays again each time it scrolls back into view. |

No slots: the text is a prop so it can be split. To replay, change the component's `key`. Same as React.

## `Odometer`

```vue
<Odometer :value="listeners" announce="polite" />
<Odometer :value="19" :format="{ style: 'currency', currency: 'USD' }" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `number` | required | The number to show. Each digit rolls when it changes. |
| `format` | `Intl.NumberFormatOptions` | none | Currency, unit, compact notation, fraction digits... |
| `locale` | `string` | `"en-US"` | BCP 47 locale. Fixed so server and browser print the same string. |
| `announce` | `"off" \| "polite"` | `"off"` | `polite` has screen readers announce each new value. |

No slots or emits. Same as React.

## `RotatingWords`

```vue
<p>Edit your podcast in <RotatingWords :words="['minutes', 'one take', 'your browser']" /></p>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `words` | `ReadonlyArray<string>` | required | Phrases to cycle through. The server renders the first. |
| `interval` | `number` | `2600` | Milliseconds each phrase stays. |
| `defaultIsPaused` | `boolean` | `false` | Paused at first when `v-model:is-paused` is not bound. |
| `readAs` | `string` | phrases joined by commas | What assistive tech reads in place of the moving slot. |
| `pauseLabel` | `string` | `"Pause rotating text"` | Button name while rotating. |
| `playLabel` | `string` | `"Resume rotating text"` | Button name while paused. |
| `nextLabel` | `string` | `"Show next phrase"` | Button name under reduced motion, where a press shows the next phrase. |

v-model: `v-model:is-paused` (`boolean`), optional. The slot is a button: a press toggles the
pause. It also holds while hovered, focused from the keyboard, off-screen or in a hidden tab.
A bound value always wins: user input only emits `update:isPaused`, and what shows changes only when the parent changes the value.
Differs from React: `isPaused` + `onPausedChange` became `v-model:is-paused` (`update:isPaused`).

## `AnimatedList`

```vue
<AnimatedList as="ol" label="Publishing queue" :items="queue" :get-key="(episode) => episode.id">
  <template #default="{ item, index }">{{ index + 1 }}. {{ item.title }}</template>
</AnimatedList>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `ReadonlyArray<T>` | required | The items, in order. Generic over the item type. |
| `getKey` | `(item: T) => string` | required | A stable id for each item. Motion follows the id. |
| `as` | `"ul" \| "ol"` | `"ul"` | `ol` when the order carries meaning. |
| `label` | `string` | none | Accessible name for the list. |
| `itemClass` | `string` | none | Class for each `li`. |

Slots: default, receiving `{ item, index }` (type `AnimatedListSlotProps<T>`); `index` counts only
the items that are staying. When an item is removed, keyboard focus inside it moves to the nearest
remaining item, else to the list. Differs from React: `renderItem` is the default slot;
`itemClassName` is `itemClass`; the array may be replaced or changed in place (`push`, `splice`);
focus is given back to the focused control after a reorder, because Vue moves the DOM node.
