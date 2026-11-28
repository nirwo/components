# Motion: entrances and text

Five components. Import each from `@prism/astro/<Name>.astro` and render it inside `PrismScope`.
Runtime functions come from `@prism/html` (`packages/html/src/motion-entrance.js`): `splitText`,
`setOdometerValue`, `setRotatorPaused`, `animateListChange`, `insertListItem`, `removeListItem`,
`reorderListItems`. Events bubble. All content is in the server markup and readable without
script; under reduced motion nothing moves.

## `<Reveal>`

```astro
<Reveal as="ul" stagger>
  <li>Silence, found for you</li>
  <li>One loudness for every voice</li>
</Reveal>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | HTML tag name | `"div"` | Element to render (`ul`, `section`, `li`...). |
| `variant` | `"rise" \| "fade" \| "blur" \| "scale"` | `"rise"` | How the content arrives. |
| `stagger` | `boolean \| number` | `false` | Bring in each direct child in turn; a number is the gap in ms. Children must be elements. |
| `delay` | `number` | `0` | Ms before a timed entrance. Ignored where the entrance is linked to scroll. |
| `once` | `boolean` | `true` | When false the content leaves again as it scrolls out. |
| `class`, other attributes | | | Passed to the element. |

- Slots: default.
- Events: none. Runtime: none. Never write `data-reveal` yourself.
- Differs from React: `delay` and a numeric `stagger` are written as `data-pz-delay` and
  `data-pz-stagger`; the behaviour copies them into the custom properties.

## `<SplitText>`

```astro
<SplitText as="h1" text="Cut the silence. Keep the conversation." />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `text` | `string` | required | Plain text. Read once as a whole; the pieces are hidden from assistive tech. |
| `as` | `"h1"`...`"h6" \| "p" \| "span" \| "div"` | `"h2"` | Element to render. |
| `by` | `"word" \| "char" \| "line"` | `"word"` | What arrives one after another. Lines are measured in the browser. |
| `stagger` | `number` | kit stagger | Ms between pieces. |
| `delay` | `number` | `0` | Ms before the first piece. |
| `once` | `boolean` | `true` | When false it plays again each time it scrolls back in. |
| `class` | `string` | | Extra class on the element. |

- Slots: none. The finished markup (readable copy plus pieces) is rendered on the server.
- Events: none.
- Runtime: `splitText(element, { by, text, stagger, delay })` rebuilds the pieces and plays again.
- Differs from React: `stagger` and `delay` travel as `data-pz-stagger` and `data-pz-delay`.

## `<Odometer>`

```astro
<Odometer value={12847} announce="polite" />
<Odometer value={19} format={{ style: "currency", currency: "USD" }} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | `number` | required | The number shown at first. Must be finite. |
| `format` | `Intl.NumberFormatOptions` | | Currency, unit, compact notation, fraction digits... |
| `locale` | `string` | `"en-US"` | BCP 47 locale. |
| `announce` | `"off" \| "polite"` | `"off"` | `polite` has screen readers announce each new value. |
| `class` | `string` | | Extra class on the root. |

- Slots: none. The wheels are rendered on the server; the behaviour rebuilds the same columns.
- Events: none.
- Runtime: `setOdometerValue(element, value)` rolls to a new value and updates `data-pz-value`.
- Differs from React: `value` is the starting value only.

## `<RotatingWords>`

```astro
<p>Edit your podcast in <RotatingWords words={["minutes", "one take", "your browser"]} readAs="minutes, in one take, in your browser" /></p>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `words` | `string[]` | required | Phrases to cycle through. The first is shown at first. |
| `interval` | `number` | `2600` | Ms each phrase stays. |
| `defaultIsPaused` | `boolean` | `false` | Start paused. |
| `readAs` | `string` | phrases joined by commas | What assistive tech reads in place of the slot. |
| `pauseLabel` | `string` | `"Pause rotating text"` | Button name while rotating. |
| `playLabel` | `string` | `"Resume rotating text"` | Button name while paused. |
| `nextLabel` | `string` | `"Show next phrase"` | Button name under reduced motion, where a press shows the next phrase. |
| `class` | `string` | | Extra class on the root. |

- Slots: none.
- Event: `pz:pausedchange` on `.pz-rotator`, detail `{ isPaused }`, when the visitor presses the slot.
- Runtime: `setRotatorPaused(element, isPaused)`. It does not fire the event.
- Differs from React: no `isPaused` or `onPausedChange`.

## `<AnimatedList>`

```astro
<AnimatedList as="ol" label="Publishing queue" items={["ep48", "ep49"]}>
  <span slot="ep48">The Night Ferry</span>
  <span slot="ep49">Salt and Static</span>
</AnimatedList>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `items` | `string[]` | required | A unique key per item, in order. Becomes `data-key`. |
| `as` | `"ul" \| "ol"` | `"ul"` | `ol` when the order carries meaning. |
| `label` | `string` | | Accessible name for the list. |
| `class` | `string` | | Extra class on the list. |
| `itemClass` | `string` | | Extra class on every item. |

- Slots: one per item, named after its key.
- Events: none.
- Runtime: nothing moves until you change the list from script. `animateListChange(list, mutate)`
  measures, runs your DOM changes and plays the motion; shortcuts are
  `insertListItem(list, item, before)`, `removeListItem(list, item)` and
  `reorderListItems(list, keys)`. New items are `li.pz-alist__item` elements with a `data-key`.
- Differs from React: `items` is a list of keys with a slot each instead of `items` + `getKey` +
  `renderItem`; `itemClassName` is `itemClass`; the component loads no script of its own.
