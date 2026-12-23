# Motion: light

Ambient light and pointer effects. All of them must sit inside `<PrismScope>`.
Runtime functions come from `@prism/html` (`motion-light.js`) and are called from a `<script>` in the page.
Every component renders its content fully on the server; script only adds the movement.
None of them takes a `style` prop: size and pad the root through `class`.

## `<Aurora>`

```astro
<Aurora class="hero">
  <h1>Cut the silence. Keep the conversation.</h1>
  <Button variant="quiet" id="aurora-pause" aria-pressed="false">Pause the light</Button>
</Aurora>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `isPaused` | `boolean` | `false` | Starts with the drift stopped (`data-pz-paused` and `data-paused` on the root). |
| `intensity` | `number` | `0.7` | Strength of the light, clamped to 0 (off) to 1 (full). |
| `class` | `string` | | Extra class on the root: give it padding, radius and a background. |

Slots: default (content in front of the light; left empty, the wrapper is not rendered).
Events: none. Runtime: `setAuroraPaused(auroraElement, isPaused)`. The loop never ends, so give
people a pause button that calls it and keeps its own `aria-pressed` in step.
The drift is CSS and runs without script; script pauses it off-screen and in a hidden tab.
Differs from React: `isPaused` is the initial state only.

## `<BeamBorder>`

```astro
<BeamBorder>
  <p>Ep. 48 · The Night Ferry. Mastering, 64% done.</p>
</BeamBorder>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `isActive` | `boolean` | `true` | Runs the bead of light. Off, the frame is a plain line. |
| `duration` | `number` | `6` | Seconds for one lap of the border. |
| `class` | `string` | | Extra class on the root; set `border-radius` or `--pz-beam-radius` there. |

Slots: default (the card's content).
Events: none. Runtime: `setBeamActive(beamElement, isActive)`, the same as toggling `data-active`.
Differs from React: `isActive` is the initial state only.

## `<Magnetic>`

```astro
<Magnetic>
  <Button variant="spark">Publish episode</Button>
</Magnetic>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `strength` | `number` | `0.35` | Share of the pointer's offset the control travels; the script caps it at 0.6. |
| `radius` | `number` | `80` | How far outside the control, in px, the pull begins. |
| `class` | `string` | | Extra class on the root. |

Slots: default (ONE control: a button or a link).
Events: none. Runtime: no functions; `data-pz-strength` and `data-pz-radius` on the root are read
live, so change the attributes. Mouse and pen only; the control never moves more than 16px.

## `<TiltCard>`

```astro
<TiltCard class="episode-card">
  <p>The Night Ferry</p>
  <Button size="sm">Play the preview</Button>
</TiltCard>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `maxTilt` | `number` | `7` | Largest tilt in degrees, reached at the edges. Clamped to 0 to 10. |
| `class` | `string` | | Extra class on the root: size it there, the card fills it. |

Slots: default (the card's content).
Events: none. Runtime: none. Flat without script, on touch and under reduced motion; keyboard
focus inside gives a small lift in CSS.

## `<FlipCard>`

```astro
<FlipCard flipLabel="Show the numbers" returnLabel="Back to the episode">
  <p slot="front">The Night Ferry</p>
  <p slot="back">18,420 listens in week one</p>
</FlipCard>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `flipLabel` | `string` | required | Text of the button on the front that turns the card over. |
| `returnLabel` | `string` | required | Text of the button on the back that turns it front again. |
| `defaultFlipped` | `boolean` | `false` | Starts on the back (`data-flipped`). |
| `class` | `string` | | Extra class on the root: size it there. |

Slots: `front`, `back`.
Events: `pz:flippedchange` on the root (bubbles), detail `{ isFlipped: boolean }`.
Runtime: `setFlipped(flipElement, isFlipped)`; it does not fire the event.
`inert` is never rendered on the server: the script adds it to the hidden face. Where scripting
is off, the stylesheet lays both faces out one under the other and hides the buttons.
Differs from React: `front` and `back` are slots; no `isFlipped` or `onFlippedChange`.

## `<ConfettiBurst>`

```astro
<span style="position: relative; display: inline-flex">
  <Button variant="spark" data-pz-confetti-burst="publish-confetti">Publish episode 48</Button>
  <ConfettiBurst id="publish-confetti" />
</span>
<p role="status">Ready when you are.</p>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | generated | Id of the element, for `data-pz-confetti-burst="<id>"` triggers. Unique per page. |
| `count` | `number` | `28` | Particles per burst; the script caps it at 48. |
| `spread` | `number` | `120` | Roughly how far, in px, the particles travel. |
| `class` | `string` | | Extra class on the root. |

Slots: none. Events: none.
Runtime: a click on any element with `data-pz-confetti-burst="<id>"` fires a burst, or call
`burst(confettiElement)`. Nothing appears without script or under reduced motion, so announce
the success in text as well.
Differs from React: no `ref` handle; `id` is added for triggers.

## `<Refraction>`

```astro
<Refraction label="What one recording turns into" bands={formats} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Describes the picture to assistive tech. |
| `bands` | `RefractionBand[]` | required | Two to eight of `{ label, detail?, tone }`, top to bottom. `tone` is `ground`, `surface`, `sunken`, `ink`, `line-strong`, `selected`, `primary` or `spark`. |
| `pauseLabel` | `string` | `"Pause light"` | Text of its pause button. |
| `playLabel` | `string` | `"Play light"` | Text of the same button while paused. |
| `class` | `string` | | Extra class on the root. |

On its style: `--pz-refraction-height` (the picture never gets lower than 50px a band);
`--pz-refraction-ground`, the colour behind it when that is not the page's, because the light paints
an opaque ground; and `--pz-refraction-reach`, a percentage that lets the light run out to the left,
behind a headline (then give it `z-index: -1` inside an ancestor with `isolation: isolate`).
The light follows the pointer over the component, or over the nearest ancestor with
`data-pz-light-stage`. It needs WebGL 2 and a graphics card; without them a still drawing shows. It stops off-screen and
stands still under reduced motion. Use it once, as a page's opening picture.
Events: none. Runtime: `setRefractionPaused(refractionElement, isPaused)`.
Differs from React: bands need no `id`.

## `<HuePicker>`

```astro
<PrismScope hue={265}>
  <HuePicker label="Show colour" options={[{ label: "Rose", hue: 5 }, { label: "Fern", hue: 150 }]} />
</PrismScope>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | The legend. |
| `options` | `HueOption[]` | required | `{ label, hue }` for each swatch. |
| `defaultValue` | `number` | the scope's hue | Hue marked at first. |
| `scope` | `string` | | Id of the scope to recolour, when it is not the one around the picker. |
| `class` | `string` | | Extra class on the root. |

Events: `pz:valuechange` with `{ value }`, a number. For any other change of look, call
`irisFrom(controlElement, update)` from `motion-light.js`.
Differs from React: it sets the scope's hue itself.

## `<SchemeToggle>`

```astro
<SchemeToggle />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | `"Dark mode"` | Names the button, which reads as pressed while dark. |
| `scope` | `string` | | Id of the scope to switch, when it is not the one around the button. |
| `class` | `string` | | Extra class on the root. |

Events: `pz:schemechange` with `{ scheme }`; remember the choice there.
Differs from React: it reads and sets the scope's scheme itself.
