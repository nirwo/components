# Prism elements: motion, light

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="@prism/elements/src/motion-light.js"></script>
```

Every element must sit inside an element with class `pz`. Attributes are kebab-case, properties
camelCase. React's `className` has no counterpart: the host has no box (`display: contents`), so
size and style the rendered root class (`.pz-aurora`, `.pz-tilt`, `.pz-flip`, ...) from your CSS.
No element here re-renders when a prop changes: every change is applied in place, so a running
loop or pointer effect is never restarted. Reduced motion is handled by the stylesheet and the
behaviours. If the script never runs, each tag simply shows its children.

## `<pz-aurora>`

```html
<pz-aurora intensity="0.7">
  <h2>Cut the silence. Keep the conversation.</h2>
  <button type="button" class="pz-btn" data-variant="quiet" data-size="md" aria-pressed="false">Pause the light</button>
</pz-aurora>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `is-paused` / `isPaused` | boolean | `false` | Stops the drift where it is. Applied through `setAuroraPaused`. |
| `intensity` | number | `0.7` | Strength of the light, 0 (off) to 1 (full); clamped. |

Children: the default slot goes in `.pz-aurora__content`, in front of the light; with no children
the backdrop is bare. Events: none. The loop never ends, so give people a pause control that sets
`isPaused` and keeps its own `aria-pressed` in step. Give `.pz-aurora` its padding, radius and
background in CSS. Same as React otherwise.

## `<pz-beam-border>`

```html
<pz-beam-border duration="6">
  <p>Ep. 48 · The Night Ferry: mastering, 64% done</p>
</pz-beam-border>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `is-active` / `isActive` | `"false"` or `false` to turn off | `true` | Runs the bead of light. Off, the frame is a plain line. Applied through `setBeamActive`. |
| `duration` | number | `6` | Seconds for one lap. |

Children: the default slot goes in `.pz-beam__body`. Events: none. Differs from React:
`is-active` is written as `is-active="false"` because its default is true. For a pill, set
`border-radius` or `--pz-beam-radius` on `.pz-beam`.

## `<pz-magnetic>`

```html
<pz-magnetic strength="0.35" radius="80">
  <button type="button" class="pz-btn" data-variant="spark" data-size="md">Publish episode</button>
</pz-magnetic>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `strength` | number | `0.35` | Share of the pointer's offset the control travels, 0 to 0.6. |
| `radius` | number | `80` | How far outside the control, in px, the pull begins. |

Children: ONE control (a button or a link). Events: none. Mouse and pen only. Same as React.

## `<pz-tilt-card>`

```html
<pz-tilt-card max-tilt="7">
  <p>The Night Ferry</p>
  <button type="button" class="pz-btn" data-variant="primary" data-size="sm">Play the preview</button>
</pz-tilt-card>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `max-tilt` / `maxTilt` | number | `7` | Largest tilt in degrees, reached at the card's edges. Capped at 10. |

Children: the default slot goes in `.pz-tilt__content`. Events: none. Size the card by giving
`.pz-tilt` a `max-inline-size`. Same as React.

## `<pz-flip-card>`

```html
<pz-flip-card flip-label="Show the numbers" return-label="Back to the episode">
  <div slot="front"><p>The Night Ferry</p></div>
  <div slot="back"><p>18,420 listens in week one</p></div>
</pz-flip-card>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `flip-label` / `flipLabel` | string | required | Text of the button on the front. |
| `return-label` / `returnLabel` | string | required | Text of the button on the back. |
| `flipped` | boolean | `false` | Shows the back. Applied through `setFlipped`; follows clicks on the card's buttons. |

Children: `slot="front"` and `slot="back"` elements, each moved into its face's
`.pz-flip__content`. Events: `pz:flippedchange` (bubbles), detail `{ isFlipped: boolean }`, fired
by a click on either button; setting `flipped` from code does not fire it. Differs from React:
`isFlipped`, `defaultFlipped` and `onFlippedChange` are the one `flipped` prop and the event;
`front` and `back` are slots. The element never writes `inert`: the behaviour adds it to the face
that cannot be seen. A missing label logs a `console.error` and leaves both faces as written.

## `<pz-confetti-burst>`

```html
<span style="position: relative; display: inline-flex">
  <button type="button" class="pz-btn" data-variant="spark" data-size="md" data-pz-confetti-burst="publish-confetti">Publish episode 48</button>
  <pz-confetti-burst id="publish-confetti"></pz-confetti-burst>
</span>
<p role="status">Ready when you are.</p>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `count` | number | `28` | Particles per burst, capped at 48. |
| `spread` | number | `120` | Roughly how far, in px, they travel. |
| `id` | string | generated | Moved to the rendered `.pz-confetti`, which is what triggers look up. |

Method: `element.burst()` fires one burst (React: `ref.current.burst()`). Triggers: a click on
any element with `data-pz-confetti-burst="<id>"` that is on the page when the element renders
fires a burst; for triggers added later, call `burst()`. No children, no events.
Differs from React: the authored `id` leaves the host, so `document.getElementById(id)` returns
the inner `.pz-confetti`; reach the host with `document.querySelector("pz-confetti-burst")`, or
pass the inner element to the exported `burst(confettiElement)`. Wiring a trigger also wires any
other plain light-family markup inside that trigger's parent. Nothing appears without script or
under reduced motion, so announce the success in text as well.
