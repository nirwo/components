# Prism elements: motion, scroll and sequence

```html
<link rel="stylesheet" href="prism.css">
<script type="module" src="elements/src/motion-scroll.js"></script>
```

Every prop is a property (camelCase) and an attribute (kebab-case). Events bubble, so listen on
the host. Write the content inside the tag: it is what shows if this script never runs. Reduced
motion is respected by the behaviours and the stylesheet; nothing here moves under it.

All five take `inner-class` / `innerClass` and `inner-style` / `innerStyle` (strings): the class
and inline style of the element the tag renders. The host is `display: contents`, so a class or
box style on the host itself has no effect. They stand in for React's `className` and `style`.

## `<pz-scroll-progress>`

```html
<pz-scroll-progress label="Reading progress"></pz-scroll-progress>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `source` | `"page"` \| `"container"` | `"page"` | `page` pins the bar to the top of the viewport. `container` follows the nearest scrolling ancestor: make the tag that container's first child. |
| `label` | string | none | Names the bar and makes it a real progressbar. Without it the bar is decoration. |
| `size` | number | `3` | Thickness in pixels. |

Children: none. Events: none.

## `<pz-parallax>`

```html
<pz-parallax depth="36" inner-style="display: grid; min-block-size: 340px; padding: 88px 24px; background: var(--pz-sunken)">
  <pz-parallax-layer speed="-1.6" is-decorative inner-style="background: radial-gradient(...)"></pz-parallax-layer>
  <pz-parallax-layer speed="0"><h2>Cut the silence. Keep the story.</h2></pz-parallax-layer>
</pz-parallax>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `depth` | number | `32` | Pixels a layer of speed 1 drifts either side of its resting place. |
| `is-clipped` / `isClipped` | `"false"` to turn off | on | Cuts layers off at the section's edge. |

Children: the layers, kept in place. Give the section its size, padding and background through
`inner-style` or `inner-class`. Events: none.
Differs from React: `isClipped` is on unless `is-clipped="false"`.

## `<pz-parallax-layer>`

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `speed` | number | required | 0 stays put, positive runs ahead, negative lags behind. Kept between -3 and 3. |
| `is-decorative` / `isDecorative` | boolean | `false` | A backdrop: fills the section, hidden from assistive tech, ignores the pointer. |

Children: the layer's content, kept in place. Events: none.
Without `speed` an error is logged and the layer rests at 0.

## `<pz-carousel>`

```html
<pz-carousel label="Episode templates" has-autoplay>
  <h3 slot="heading">Start from a template</h3>
  <article>Interview</article>
  <article>Solo essay</article>
  <article>Roundtable</article>
</pz-carousel>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the carousel. |
| `value` | number | `0` | Leading slide, from 0. Changing it scrolls there. |
| `has-autoplay` / `hasAutoplay` | boolean | `false` | Advances on its own and shows a pause button. Never runs under reduced motion. |
| `interval` | number | `6000` | Milliseconds each position is held while autoplaying. |
| `is-paused` / `isPaused` | boolean | `false` | Holds autoplay still from outside. |
| `prev-label` / `prevLabel` | string | `"Previous slide"` | Name of the previous button. |
| `next-label` / `nextLabel` | string | `"Next slide"` | Name of the next button. |
| `pause-label` / `pauseLabel` | string | `"Pause slide rotation"` | Name of the pause button while playing. |
| `play-label` / `playLabel` | string | `"Start slide rotation"` | Name of the pause button once paused. |
| `dots-label` / `dotsLabel` | string | `"Choose a slide"` | Names the group of position dots. |
| `position-label` / `positionLabel` | string | `"{position} of {total}"` | Pattern for each slide's name and for the text that replaces the dots when they do not fit. |
| `dot-label` / `dotLabel` | string | `"Go to slide {position}"` | Pattern for each dot's name. |

Children: each element child is one slide; `slot="heading"` children sit beside the buttons.
Slides per view: set `--pz-carousel-per-view` on `.pz-carousel` from your stylesheet, or on the
host's `style` (custom properties inherit through it).
Events: `pz:valuechange`, detail `{ value }`, once scrolling has come to rest;
`pz:pausedchange`, detail `{ isPaused }`, when the pause button is pressed.
`value`, `is-paused`, `interval` and `play-label` apply in place. Any other change renders again,
returns to the slide the carousel last rested on and stays paused if the visitor had pressed pause. `value` is not rewritten when the visitor
scrolls; read the position from `pz:valuechange`.
Differs from React: `getSlideLabel`, `getDotLabel` and `getPositionLabel` are the two patterns
above; `heading` is a slot; no `defaultValue`. Without `label` an error is logged and the
children are left as written.

## `<pz-sticky-story>`

```html
<pz-sticky-story label="A week of making an episode">
  <pz-story-step id="monday">
    <p slot="eyebrow">Monday</p>
    <h3 slot="title">Everyone on their own track</h3>
    <p>Send a link. Guests record in the browser.</p>
    <img slot="media" src="session.png" alt="Three tracks recording">
  </pz-story-step>
  <pz-story-step id="tuesday">
    <p slot="eyebrow">Tuesday</p>
    <h3 slot="title">Cut the silence, keep the pauses</h3>
    <p>Tideline finds the dead air.</p>
    <img slot="media" src="trim.png" alt="Four minutes removed">
  </pz-story-step>
</pz-sticky-story>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Accessible name of the section. |
| `heading-level` / `headingLevel` | `2` \| `3` \| `4` | `3` | Heading level of the step titles. |
| `media-side` / `mediaSide` | `"start"` \| `"end"` | `"end"` | Side the pinned media sits on, on wide screens. |

Children: `<pz-story-step>` carriers (not elements of their own), one per step:

| Part | Meaning |
| --- | --- |
| `id` attribute | The id the step reports in `pz:activechange`. |
| `slot="title"` child | The step's heading. Required. Write it as a heading (`<h3 slot="title">`); its content moves into a heading of `heading-level`. |
| `slot="eyebrow"` child | Optional short line above the title. Its content moves into the eyebrow paragraph. |
| `slot="media"` children | The step's media, pinned while the step is current. |
| other children | The step's body text. |

`title` and `eyebrow` attributes are still read when the matching slot child is absent, but an
attribute is not on the page until this script runs: prefer the children.
Events: `pz:activechange`, detail `{ id, index }`, when another step reaches the middle of the
viewport or takes keyboard focus.
`label` and `media-side` apply in place; a `heading-level` change renders again and starts from
the first step.
Differs from React: steps are carrier children instead of a `steps` array, and a step's title
and eyebrow are slot children instead of strings. Without `label` an error is logged and the
children are left as written.
