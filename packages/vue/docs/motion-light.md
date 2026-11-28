# Prism for Vue: motion, light

Import each component from `packages/vue/src/<Name>.vue` and the types from
`packages/vue/src/types/motion-light.ts`. Everything must sit inside a `PrismScope`. `class`,
`style`, native attributes and listeners fall through to the root element. All six render their
content in full on the server and without script; every effect is added after mount, and none of
them moves under `prefers-reduced-motion: reduce`.

## `Aurora`

```vue
<Aurora :is-paused="isPaused"><h1>Cut the silence.</h1></Aurora>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `isPaused` | `boolean` | `false` | Stops the drift where it is. Give people a control for it: the loop never ends by itself. |
| `intensity` | `number` | `0.7` | Strength of the light from 0 (off) to 1 (full), clamped. |

Slots: default (content in front of the light; with no content the wrapper is left out). The
drift also stops off-screen and while the tab is hidden (`data-paused`). Same as React.

## `BeamBorder`

```vue
<BeamBorder :is-active="isLive"><p>Ep. 48 · mastering</p></BeamBorder>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `isActive` | `boolean` | `true` | Runs the bead of light. Off, the frame is a plain line. |
| `duration` | `number` | `6` | Seconds for one lap of the border. |

Slots: default. Set `border-radius` or `--pz-beam-radius` on it to match the card. The lap stops
off-screen and while the tab is hidden. Same as React.

## `Magnetic`

```vue
<Magnetic><Button variant="spark">Publish episode</Button></Magnetic>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `strength` | `number` | `0.35` | Share of the pointer's offset the control travels, 0 to 0.6. |
| `radius` | `number` | `80` | How far outside the control, in px, the pull begins. |

Slots: default (one control). Mouse and pen only; touch and keyboard see no change. Same as React.

## `TiltCard`

```vue
<TiltCard><article>The Night Ferry</article></TiltCard>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `maxTilt` | `number` | `7` | Largest tilt in degrees, reached at the card's edges. Capped at 10. |

Slots: default. Mouse and pen only; keyboard focus inside gives a small static lift. Same as React.

## `FlipCard`

```vue
<FlipCard v-model:is-flipped="isFlipped" flip-label="Show the numbers" return-label="Back to the episode">
  <template #front><p>The Night Ferry</p></template>
  <template #back><p>18,420 listens</p></template>
</FlipCard>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `flipLabel` | `string` | required | Text of the button on the front that turns the card over. |
| `returnLabel` | `string` | required | Text of the button on the back that turns it front again. |
| `defaultFlipped` | `boolean` | `false` | Side shown at first when `v-model:is-flipped` is not bound. |

v-model: `v-model:is-flipped` (`boolean`), optional. Emits: `update:isFlipped` with the new
value. A bound value always wins: user input only emits `update:isFlipped`, and what shows changes only when the parent changes the value. Slots: `#front`, `#back`. The hidden face is `inert`; when a flip hides the face holding
keyboard focus, focus moves to the other face's button, whoever asked for the flip.
Differs from React: `front` / `back` are slots, and `isFlipped` + `onFlippedChange` are the model.

## `ConfettiBurst`

```vue
<script setup lang="ts">
import { useTemplateRef } from "vue";
import type { ConfettiBurstHandle } from "packages/vue/src/types/motion-light";

const confetti = useTemplateRef<ConfettiBurstHandle>("confetti");
</script>

<template>
  <span style="position: relative; display: inline-flex">
    <Button @click="confetti?.burst()">Publish</Button>
    <ConfettiBurst ref="confetti" />
  </span>
</template>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `count` | `number` | `28` | Particles per burst, capped at 48 (96 alive at once). |
| `spread` | `number` | `120` | Roughly how far, in px, the particles travel. |

Exposes: `burst()`, which fires one burst and does nothing under reduced motion. No slots, no
emits. The element is `aria-hidden`, so announce the success in text as well.
Differs from React: the handle comes from a template ref (`defineExpose`) instead of a `ref` prop.
