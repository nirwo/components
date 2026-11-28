# Motion: scroll

Scroll-driven components: `ScrollProgress`, `StickyStory`, `Carousel`, `Parallax` and `ParallaxLayer`.
All content is in the server-rendered markup; script only adds state after mount. Under
`prefers-reduced-motion: reduce` the carousel jumps instead of gliding and never autoplays, and
parallax layers rest in place.

## `ScrollProgress`

```vue
<div class="reader" style="block-size: 340px; overflow-y: auto">
  <ScrollProgress source="container" label="Reading progress" />
  <article>...</article>
</div>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `source` | `"page" \| "container"` | `"page"` | `"page"` pins the bar to the top of the viewport. `"container"` follows the nearest scrolling ancestor: render the bar as its first child. |
| `label` | `string` | none | Names the bar and makes it a real `progressbar` with `aria-valuenow`. Leave unset for decoration (`aria-hidden`). |
| `size` | `number` | `3` | Thickness in pixels. |

No v-model, emits or slots. Same as React.

## `StickyStory`

```vue
<StickyStory label="How an episode gets made" :steps="steps" @active-change="onActiveChange">
  <template #media-record><img src="/record.png" alt="Three tracks recording" /></template>
  <template #media-publish="{ step, index }">...</template>
</StickyStory>
```

`steps` is `StickyStoryStep[]`: `{ id, title, eyebrow?, content? }`.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the section. |
| `steps` | `ReadonlyArray<StickyStoryStep>` | required | One entry per step. |
| `headingLevel` | `2 \| 3 \| 4` | `3` | Heading tag of each step's title. |
| `mediaSide` | `"start" \| "end"` | `"end"` | Side the pinned media sits on, on wide screens. |

- Emits: `activeChange(id: string, index: number)` when a different step reaches the middle of the viewport or receives keyboard focus.
- Slots: `<id>` for a step's text (falls back to the step's `content` string) and `media-<id>` for its media. Both receive `{ step, index }`.
- Differs from React: `content` and `media` are not fields holding nodes. `content` is plain text or the `<id>` slot; `media` is only the `media-<id>` slot.

## `Carousel`

```vue
<Carousel v-model="slide" label="Episode templates" has-autoplay>
  <template #heading><h3>Start from a template</h3></template>
  <TemplateCard v-for="template in templates" :key="template.name" :template="template" />
</Carousel>
```

Each child of the default slot is one slide (`v-for` lists are opened up, `v-if` gaps are dropped).
Slides per view come from the `--pz-carousel-per-view` custom property.

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Accessible name for the carousel. |
| `heading` | `string` | none | Text beside the buttons. The `heading` slot replaces it. |
| `defaultValue` | `number` | `0` | Leading slide at first when `v-model` is not bound. |
| `hasAutoplay` | `boolean` | `false` | Advance on its own. Shows a pause button; stops on hover, on focus, off screen and in a hidden tab. Never under reduced motion. |
| `interval` | `number` | `6000` | Milliseconds each position is held while autoplaying. |
| `isPaused` | `boolean` | `false` | Hold autoplay still from outside. |
| `prevLabel` / `nextLabel` | `string` | `"Previous slide"` / `"Next slide"` | Names of the step buttons. |
| `pauseLabel` / `playLabel` | `string` | `"Pause slide rotation"` / `"Start slide rotation"` | Names of the pause button. |
| `dotsLabel` | `string` | `"Choose a slide"` | Names the group of position dots. |
| `getSlideLabel` | `(position, total) => string` | `"2 of 6"` | Name of each slide. |
| `getDotLabel` | `(position, total) => string` | `"Go to slide 2"` | Name of each position dot. |
| `getPositionLabel` | `(position, total) => string` | `"2 of 6"` | Text shown in place of the dots when they do not fit. |

- `v-model` (`number`): index of the leading slide. Updated once scrolling has come to rest; setting it scrolls there. Optional. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. The carousel scrolls back to a bound index the parent did not move.
- Emits: `update:modelValue(index: number)` only.
- Slots: default (the slides), `heading`.
- Keys: arrow keys (mirrored in right-to-left text), Home and End, unless a widget inside a slide uses them.
- Differs from React: `value` / `onValueChange` are `v-model`; `heading` is a string prop or slot; `children` is the default slot. `CarouselFrame.vue`, `CarouselControls.vue` and `CarouselDots.vue` are private parts, not for direct use.

## `Parallax`

```vue
<Parallax :depth="36">
  <ParallaxLayer :speed="-1.6" is-decorative class="glow" />
  <ParallaxLayer :speed="0"><h2>Cut the silence.</h2></ParallaxLayer>
</Parallax>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `depth` | `number` | `32` | Pixels a layer of speed 1 drifts either side of its resting place while the section crosses the viewport. |
| `isClipped` | `boolean` | `true` | Cut layers off at the section's edge. |

Default slot: the layers. Native attributes, `class` and `style` fall through. Same as React.

## `ParallaxLayer`

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `speed` | `number` | required | 0 stays put, positive runs ahead (foreground), negative lags behind (background). Kept between -3 and 3. |
| `isDecorative` | `boolean` | `false` | A backdrop: fills the section, is hidden from assistive tech and ignores the pointer. |

Default slot: the layer's content. Native attributes, `class` and `style` fall through. Same as React.
