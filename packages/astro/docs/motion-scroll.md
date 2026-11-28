# Motion: scroll and sequence

Five components. Import each from `@prism/astro/<Name>.astro` and render it inside `PrismScope`.
Runtime functions come from `@prism/html` (`packages/html/src/motion-scroll.js`):
`setCarouselIndex`, `setCarouselPaused`. Events bubble. All content is in the server markup and
reachable without script; under reduced motion nothing moves by itself.

## `<ScrollProgress>`

```astro
<ScrollProgress label="Reading progress" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `source` | `"page" \| "container"` | `"page"` | `page` pins the bar to the top of the viewport. `container` follows the nearest scrolling ancestor: make the bar that container's first child. |
| `label` | `string` | | Names the bar and makes it a real progressbar. Unset, it is decoration (`aria-hidden`). |
| `size` | `number` | `3` | Thickness in pixels. |
| `class` | `string` | | Extra class on the root. |

- Slots: none. Events: none. Runtime: none.
- Same API as React.

## `<Parallax>` and `<ParallaxLayer>`

```astro
<Parallax depth={36} style="min-block-size: 340px; padding: 88px 24px">
  <ParallaxLayer speed={-1.6} isDecorative style="background: radial-gradient(...)" />
  <ParallaxLayer speed={0}><h2>Cut the silence.</h2></ParallaxLayer>
</Parallax>
```

`Parallax`:

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `depth` | `number` | `32` | Pixels a layer of speed 1 drifts either side of its resting place. |
| `isClipped` | `boolean` | `true` | Cut layers off at the section's edge. |
| `class`, `style`, other `div` attributes | | | Passed to the root. `style` is a string. |

`ParallaxLayer`:

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `speed` | `number` | required | 0 stays put, positive runs ahead, negative lags behind. Kept between -3 and 3. |
| `isDecorative` | `boolean` | `false` | A backdrop: fills the section, hidden from assistive tech, ignores the pointer. |
| `class`, `style`, other `div` attributes | | | Passed to the layer. `style` is a string. |

- Slots: default, on both.
- Events: none. Runtime: none. CSS only, no script: the speed is clamped on the server.
- Differs from React: `ParallaxLayer` is its own file; `style` is a string, not an object.

## `<Carousel>`

```astro
<Carousel label="Episode templates" slides={["interview", "solo"]} hasAutoplay>
  <h3 slot="heading">Start from a template</h3>
  <article slot="interview">Interview</article>
  <article slot="solo">Solo essay</article>
</Carousel>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the carousel. |
| `slides` | `string[]` | required | One id per slide, in order; each names that slide's slot. |
| `defaultValue` | `number` | `0` | Slide to lead with at the start, from 0. |
| `hasAutoplay` | `boolean` | `false` | Advance on its own; adds the pause button. Never runs under reduced motion. |
| `interval` | `number` | `6000` | Ms each position is held while autoplaying. |
| `isPaused` | `boolean` | `false` | Hold autoplay still from the start. |
| `prevLabel` / `nextLabel` | `string` | `"Previous slide"` / `"Next slide"` | Button names. |
| `pauseLabel` / `playLabel` | `string` | `"Pause slide rotation"` / `"Start slide rotation"` | Pause button name while playing / once paused. |
| `dotsLabel` | `string` | `"Choose a slide"` | Names the group of dots. |
| `getSlideLabel` | `(position, total) => string` | `"2 of 6"` | Name of each slide. Runs on the server. |
| `dotLabel` | `string` | `"Go to slide {position}"` | Name of each dot, a template with `{position}` and `{total}`. |
| `positionLabel` | `string` | `"{position} of {total}"` | Text shown in place of the dots when they do not fit; same template form. |
| `class` | `string` | | Extra class on the root. |

- Slots: `heading`, and one per slide, named after its id.
- Slides per view: set `--pz-carousel-per-view` (and `--pz-carousel-gap`) on `.pz-carousel` in
  your stylesheet, e.g. in a container query.
- Events on `.pz-carousel`: `pz:valuechange`, detail `{ value }` (index of the leading slide),
  once scrolling rests; `pz:pausedchange`, detail `{ isPaused }`, when the pause button is pressed.
- Runtime: `setCarouselIndex(element, index)`, `setCarouselPaused(element, isPaused)`.
- Differs from React: slides are `slides` ids plus slots, not children; `heading` is a slot; no
  `value` or `onValueChange`; `getDotLabel` and `getPositionLabel` are the template strings
  `dotLabel` and `positionLabel`, because the browser fills them for dots it adds later.

## `<StickyStory>`

```astro
<StickyStory label="A week of making an episode" steps={[{ id: "monday", eyebrow: "Monday", title: "Everyone on their own track" }]}>
  <Fragment slot="monday">Guests record in the browser, each on a separate track.</Fragment>
  <img slot="media-monday" src="/session.png" alt="Three tracks recording" />
</StickyStory>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the section. |
| `steps` | `StickyStoryStep[]` (`{ id, eyebrow?, title }`) | required | The steps, in reading order. The first is active at first. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | Heading level of each step's title. |
| `mediaSide` | `"start" \| "end"` | `"end"` | Side the pinned media sits on, on wide screens. |
| `class` | `string` | | Extra class on the root. |

- Slots: per step, `<id>` for the body and `media-<id>` for the media.
- Event: `pz:activechange` on `.pz-sticky-story`, detail `{ id, index }`.
- Runtime: none.
- Differs from React: `content` and `media` move from the step to slots; no `onActiveChange`.
