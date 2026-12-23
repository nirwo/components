# Prism elements: motion, light

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="@prism/elements/src/motion-light.js"></script>
```

Every element must sit inside an element with class `pz`. Attributes are kebab-case, properties
camelCase. React's `className` has no counterpart: the host has no box (`display: contents`), so
size and style the rendered root class (`.pz-aurora`, `.pz-tilt`, `.pz-flip`, ...) from your CSS.
Except for `<pz-refraction>`, no element re-renders when a prop changes: every change is applied in place, so a running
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

## `<pz-refraction>`

```html
<pz-refraction label="What one recording turns into" bands='[{"label":"Audio","tone":"ink"},{"label":"Clips","detail":"Six","tone":"spark"}]'></pz-refraction>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Describes the picture to assistive tech. |
| `bands` | JSON | required | Two to eight of `{ label, detail?, tone }`, top to bottom. `tone` is `ground`, `surface`, `sunken`, `ink`, `line-strong`, `selected`, `primary` or `spark`. |
| `pause-label` / `pauseLabel` | string | `"Pause light"` | Text of its pause button. |
| `play-label` / `playLabel` | string | `"Play light"` | Text of the same button while paused. |

On its style: `--pz-refraction-height` (the picture never gets lower than 50px a band);
`--pz-refraction-ground`, the colour behind it when that is not the page's, because the light paints
an opaque ground; and `--pz-refraction-reach`, a percentage that lets the light run out to the left,
behind a headline (then give it `z-index: -1` inside an ancestor with `isolation: isolate`).
The light follows the pointer over the component, or over the nearest ancestor with
`data-pz-light-stage`. It needs WebGL 2 and a graphics card; without them a still drawing shows. It stops off-screen and
stands still under reduced motion. Use it once, as a page's opening picture.
Set those on `.pz-refraction`. No children, no events. A changed prop renders it again, and the
light starts over. `setRefractionPaused(refractionElement, isPaused)` pauses it from script.

## `<pz-hue-picker>`

```html
<pz-hue-picker label="Show colour" options='[{"label":"Rose","hue":5},{"label":"Fern","hue":150}]'></pz-hue-picker>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | The legend. |
| `options` | JSON | required | `{ label, hue }` for each swatch. |
| `value` | number | the scope's hue | The marked swatch. Setting it does not recolour the scope. |
| `scope` | string | | Id of the scope to recolour, when it is not the one around the element. |

Events: `pz:valuechange` with `{ value }`, a number. For any other change of look, call the exported
`irisFrom(controlElement, update)`. Differs from React: it sets the scope's hue itself.

## `<pz-scheme-toggle>`

```html
<pz-scheme-toggle></pz-scheme-toggle>
```

| Attribute / property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | `"Dark mode"` | Names the button, which reads as pressed while dark. |
| `scope` | string | | Id of the scope to switch, when it is not the one around the element. |

Events: `pz:schemechange` with `{ scheme }`; remember the choice there.
Differs from React: it reads and sets the scope's scheme itself.
