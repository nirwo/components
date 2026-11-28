# Prism elements: motion, entrances and text

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/motion-entrance.js"></script>
```

Every prop is a property (camelCase) and an attribute (kebab-case). `json` props also accept a
child `<script type="application/json" data-prop="name">`. Events bubble, so listen on the host.
Write the content inside the tag: it is what shows if this script never runs. Reduced motion is
respected by the behaviours and the stylesheet; nothing here moves under it.

All five take `inner-class` / `innerClass` and `inner-style` / `innerStyle` (strings): the class
and inline style of the element the tag renders. The host is `display: contents`, so a class or
box style on the host itself has no effect. They stand in for React's `className` and `style`.

## `<pz-reveal>`

```html
<pz-reveal as="ul" stagger>
  <li>Silence, found for you</li>
  <li>One loudness for every voice</li>
</pz-reveal>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | string | `"div"` | Element to render: `div`, `section`, `article`, `aside`, `header`, `footer`, `main`, `nav`, `ul`, `ol`, `li`, `p`, `span` or `figure`. |
| `variant` | `"rise"` \| `"fade"` \| `"blur"` \| `"scale"` | `"rise"` | How the content arrives. |
| `stagger` | flag or number | off | Present: each direct child arrives in turn. A number is the gap in milliseconds. `"false"` is off. |
| `delay` | number | `0` | Milliseconds before a timed entrance. Ignored where the entrance is linked to scroll. |
| `once` | `"false"` to turn off | on | When off, the content leaves again as it scrolls out. |

Children: the content, kept in place inside the rendered element. With `stagger`, each child
must be an element. Events: none.
Differs from React: `once` is on unless `once="false"`; `stagger` is one attribute for both forms.

## `<pz-split-text>`

```html
<pz-split-text as="h2" by="word">Cut the silence. Keep the conversation.</pz-split-text>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `text` | string | the tag's own text | The headline. Read out once as a whole. |
| `as` | `"h1"` to `"h6"`, `"p"`, `"span"`, `"div"` | `"h2"` | Element to render. |
| `by` | `"word"` \| `"char"` \| `"line"` | `"word"` | What arrives one after another. |
| `stagger` | number | kit default | Milliseconds between pieces. |
| `delay` | number | `0` | Milliseconds before the first piece. |
| `once` | `"false"` to turn off | on | When off, it plays again each time it scrolls back in. |

Children: plain text, used when `text` is not set. Events: none.
Changing `text`, `by`, `stagger` or `delay` rebuilds the pieces in place and plays them again.
Differs from React: `text` may be written as the tag's content.

## `<pz-odometer>`

```html
<pz-odometer value="12847" announce="polite">12,847</pz-odometer>
<pz-odometer value="19" format='{"style":"currency","currency":"USD"}'>$19.00</pz-odometer>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `value` | number | required | The number to show. Changing it rolls the digits in place. |
| `format` | json `Intl.NumberFormat` options | `{}` | Currency, unit, fraction digits and so on. |
| `locale` | string | `"en-US"` | BCP 47 locale. |
| `announce` | `"off"` \| `"polite"` | `"off"` | `polite` has screen readers announce each new value. |

Children: the formatted number as plain text, shown until the wheels are built. Events: none.
Without `value` an error is logged and the content is left as written.

## `<pz-rotating-words>`

```html
<p>Edit your podcast in
  <pz-rotating-words words='["minutes","one take","your browser"]' read-as="minutes, in one take, in your browser">minutes</pz-rotating-words>
</p>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `words` | json `string[]` | required | The phrases, in order. |
| `interval` | number | `2600` | Milliseconds each phrase stays. |
| `is-paused` / `isPaused` | boolean | `false` | Pauses or resumes in place. Follows the visitor's own presses. |
| `read-as` / `readAs` | string | phrases joined by commas | What assistive tech reads in place of the slot. |
| `pause-label` / `pauseLabel` | string | `"Pause rotating text"` | Button name while rotating. |
| `play-label` / `playLabel` | string | `"Resume rotating text"` | Button name while paused. |
| `next-label` / `nextLabel` | string | `"Show next phrase"` | Button name under reduced motion. |

Children: the first phrase as plain text, shown until the slot is built.
Events: `pz:pausedchange`, detail `{ isPaused }`, when the visitor presses the slot.
Differs from React: no `defaultIsPaused`; `is-paused` is both the start state and the control.
Changing anything but `is-paused` renders again and starts from the first phrase.

## `<pz-animated-list>`

```html
<pz-animated-list as="ol" label="Publishing queue">
  <div data-key="ep48">The Night Ferry</div>
  <div data-key="ep49">Salt and Static</div>
</pz-animated-list>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `as` | `"ul"` \| `"ol"` | `"ul"` | `ol` when the order carries meaning. |
| `label` | string | none | Accessible name of the list. |
| `item-class` / `itemClass` | string | none | Extra class for every item. |

Children: one element per item, each with a unique `data-key`. An `li` child is used as the
item; any other element is wrapped in an `li` that takes its `data-key`.

| Member | Meaning |
| --- | --- |
| `list` | The rendered `ul` or `ol`. |
| `insertItem(element, before?)` | Adds an item before the given item or key, or at the end. |
| `removeItem(itemOrKey)` | Removes an item: the item, an element inside it, or its key. |
| `reorder(keys)` | Puts the items in the order of the given keys. |
| `change(mutate)` | Runs `mutate()` (ordinary DOM calls on the items of `list`) and animates the difference. |

Events: none.
Differs from React: no `items`, `getKey` or `renderItem`; items are children and change through
the methods above. The element never renders again after the first time, so added items stay.
