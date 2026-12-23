<script setup lang="ts">
import { ref, useTemplateRef } from "vue";

import Aurora from "../../../src/Aurora.vue";
import BeamBorder from "../../../src/BeamBorder.vue";
import Button from "../../../src/Button.vue";
import ConfettiBurst from "../../../src/ConfettiBurst.vue";
import FlipCard from "../../../src/FlipCard.vue";
import HuePicker from "../../../src/HuePicker.vue";
import Magnetic from "../../../src/Magnetic.vue";
import PrismScope from "../../../src/PrismScope.vue";
import Refraction from "../../../src/Refraction.vue";
import SchemeToggle from "../../../src/SchemeToggle.vue";
import TiltCard from "../../../src/TiltCard.vue";

import type { ConfettiBurstHandle, Scheme } from "../../../src/types/motion-light";

const HOSTILE = "<img src=x onerror=alert(1)>";
const FULL_INTENSITY = 0.7;
const DIM_INTENSITY = 0.3;
const SLOW_LAP_S = 6;
const FAST_LAP_S = 2;
const GENTLE_TILT_DEG = 7;
const STEEP_TILT_DEG = 10;
const SOFT_PULL = 0.35;
const HARD_PULL = 0.6;
const SMALL_BURST = 28;
const BIG_BURST = 48;

const EXPORT_QUEUE = [
  { id: "ep48", title: "Ep. 48 · The Night Ferry", detail: "Mastering, 64% done", isLive: true },
  { id: "ep47", title: "Ep. 47 · Salt and Static", detail: "Queued, starts next", isLive: false },
] as const;

const EPISODE_STATS = [
  { label: "Listens in week one", value: "18,420" },
  { label: "Finished the episode", value: "71%" },
  { label: `Silence removed ${HOSTILE}`, value: "6 min 12 s" },
] as const;

const FORMATS = [
  { id: "audio", label: "Audio", detail: "WAV and MP3", tone: "sunken" },
  { id: "transcript", label: "Transcript", detail: "Searchable text", tone: "ink" },
  { id: "chapters", label: "Chapters", detail: "With titles", tone: "selected" },
  { id: "clips", label: "Clips", detail: "Six, ready to post", tone: "primary" },
  { id: "notes", label: "Show notes", detail: "Drafted for you", tone: "spark" },
] as const;

const SHOW_HUES = [
  { label: "Cobalt", hue: 265 },
  { label: "Rose", hue: 5 },
  { label: "Fern", hue: 150 },
  { label: "Lagoon", hue: 215 },
];

const showHue = ref(265);
const showScheme = ref<Scheme>("light");
const isLightPaused = ref(false);
const intensity = ref(FULL_INTENSITY);
const isExporting = ref(true);
const lapSeconds = ref(SLOW_LAP_S);
const pull = ref(SOFT_PULL);
const maxTilt = ref(GENTLE_TILT_DEG);
const isFlipped = ref(false);
const flipCount = ref(0);
const burstSize = ref(SMALL_BURST);
const publishCount = ref(0);
const confetti = useTemplateRef<ConfettiBurstHandle>("confetti");

const toggle = <Value,>(current: Value, options: readonly [Value, Value]) => (current === options[0] ? options[1] : options[0]);

function publish() {
  confetti.value?.burst();
  publishCount.value += 1;
}
</script>

<template>
  <section>
    <h2>Aurora</h2>
    <Aurora class="ml-hero" :is-paused="isLightPaused" :intensity="intensity">
      <p class="ml-eyebrow">Tideline 3</p>
      <h3 class="ml-headline">Cut the silence. Keep the conversation.</h3>
      <p class="ml-lede">
        Tideline finds the dead air, the false starts and the long breaths in a recording, and takes them out
        without touching the rhythm of the people talking.
      </p>
      <div class="ml-row">
        <Button>Start editing free</Button>
        <Button variant="quiet" :aria-pressed="isLightPaused" @click="isLightPaused = !isLightPaused">Pause the light</Button>
        <Button variant="quiet" @click="intensity = toggle(intensity, [FULL_INTENSITY, DIM_INTENSITY])">Intensity {{ intensity }}</Button>
      </div>
    </Aurora>
    <Aurora class="ml-hero ml-hero--bare" />
    <p class="ml-meta">isPaused: {{ isLightPaused }}. The second one has no slot content, so it renders no content wrapper.</p>
  </section>

  <section>
    <h2>BeamBorder</h2>
    <div class="ml-stack">
      <BeamBorder v-for="episode in EXPORT_QUEUE" :key="episode.id" :is-active="episode.isLive && isExporting" :duration="lapSeconds">
        <div class="ml-export">
          <div>
            <p class="ml-title">{{ episode.title }}</p>
            <p class="ml-meta">{{ episode.isLive && !isExporting ? "Export paused" : episode.detail }}</p>
          </div>
          <div v-if="episode.isLive" class="ml-row ml-row--tight">
            <Button size="sm" variant="quiet" @click="isExporting = !isExporting">{{ isExporting ? "Pause export" : "Resume export" }}</Button>
            <Button size="sm" variant="quiet" @click="lapSeconds = toggle(lapSeconds, [SLOW_LAP_S, FAST_LAP_S])">Lap {{ lapSeconds }}s</Button>
          </div>
        </div>
      </BeamBorder>
      <BeamBorder class="ml-pill" :duration="4">
        <span class="ml-pill__text">Recording · Studio B · 00:42:17</span>
      </BeamBorder>
    </div>
  </section>

  <section>
    <h2>Magnetic</h2>
    <div class="ml-field">
      <Magnetic :strength="pull">
        <Button variant="spark">Publish episode</Button>
      </Magnetic>
      <Magnetic :strength="0.5" :radius="60">
        <Button variant="quiet">Share a preview</Button>
      </Magnetic>
      <Button size="sm" variant="quiet" @click="pull = toggle(pull, [SOFT_PULL, HARD_PULL])">Strength {{ pull }}</Button>
    </div>
  </section>

  <section>
    <h2>TiltCard</h2>
    <TiltCard class="ml-card" :max-tilt="maxTilt">
      <div class="ml-episode">
        <div class="ml-cover" aria-hidden="true">48</div>
        <p class="ml-title">The Night Ferry</p>
        <p class="ml-meta">Harbour Lines · 38 min · mastered at -16 LUFS</p>
        <Button size="sm">Play the preview</Button>
      </div>
    </TiltCard>
    <div class="ml-row ml-row--centre">
      <Button size="sm" variant="quiet" @click="maxTilt = toggle(maxTilt, [GENTLE_TILT_DEG, STEEP_TILT_DEG])">Max tilt {{ maxTilt }}deg</Button>
    </div>
  </section>

  <section>
    <h2>FlipCard</h2>
    <FlipCard class="ml-card" v-model:is-flipped="isFlipped" flip-label="Show the numbers" :return-label="`Back to the episode ${HOSTILE}`" @update:is-flipped="flipCount += 1">
      <template #front>
        <p class="ml-eyebrow">Episode 48</p>
        <p class="ml-title">The Night Ferry</p>
        <p class="ml-meta">
          A deckhand, a fog bank and the last crossing of the season. Recorded on board, cleaned up in Tideline.
        </p>
      </template>
      <template #back>
        <dl class="ml-stats">
          <div v-for="stat in EPISODE_STATS" :key="stat.label" class="ml-stats__row">
            <dt>{{ stat.label }}</dt>
            <dd>{{ stat.value }}</dd>
          </div>
        </dl>
      </template>
    </FlipCard>
    <div class="ml-row ml-row--centre">
      <Button size="sm" variant="quiet" @click="isFlipped = !isFlipped">Flip from outside</Button>
    </div>
    <p class="ml-meta" role="status">v-model:is-flipped: {{ isFlipped }} · update:isFlipped fired {{ flipCount }} times</p>
    <FlipCard class="ml-card" default-flipped flip-label="Show the credits" return-label="Back to the cover">
      <template #front><p class="ml-title">Salt and Static</p></template>
      <template #back><p class="ml-meta">Unbound, starts flipped: produced by Amara Okafor, mixed by Jun Sato.</p></template>
    </FlipCard>
  </section>

  <section>
    <h2>ConfettiBurst</h2>
    <div class="ml-field" data-layout="column">
      <span class="ml-anchor">
        <Button variant="spark" @click="publish">Publish episode 48</Button>
        <ConfettiBurst ref="confetti" :count="burstSize" />
      </span>
      <p class="ml-meta" role="status">
        {{ publishCount > 0 ? "The Night Ferry is live in every podcast app." : "Ready when you are." }}
      </p>
      <Button size="sm" variant="quiet" @click="burstSize = toggle(burstSize, [SMALL_BURST, BIG_BURST])">Count {{ burstSize }}</Button>
      <p class="ml-meta">burst() called {{ publishCount }} times</p>
    </div>
  </section>

  <section>
    <h2>Refraction</h2>
    <Refraction class="ml-refraction" label="What one recording turns into" :bands="FORMATS" />
  </section>

  <section>
    <h2>HuePicker and SchemeToggle</h2>
    <PrismScope class="ml-show" :hue="showHue" :scheme="showScheme">
      <HuePicker v-model="showHue" label="Show colour" :options="SHOW_HUES" />
      <SchemeToggle v-model:scheme="showScheme" />
    </PrismScope>
  </section>
</template>

<style>
/* Layout for this demo page only; none of it is part of Prism. */
.ml-hero { padding: clamp(28px, 6vw, 72px) clamp(20px, 5vw, 56px); border-radius: var(--pz-radius-container); background: var(--pz-ground); box-shadow: inset 0 0 0 1.5px var(--pz-line); }
.ml-hero--bare { min-block-size: 96px; }
.ml-eyebrow { margin: 0; font: 600 0.8125rem/1.2 var(--pz-font-body); letter-spacing: 0.08em; text-transform: uppercase; color: var(--pz-ink-soft); }
.ml-headline { max-inline-size: 16ch; margin: 12px 0 0; font: 700 clamp(2rem, 5.5vw, 3.5rem) / 1.02 var(--pz-font-display); letter-spacing: -0.035em; text-wrap: balance; color: var(--pz-ink); }
.ml-lede { max-inline-size: 46ch; margin: 16px 0 0; font-size: 1.0625rem; line-height: 1.55; color: var(--pz-ink-soft); }
.ml-row { display: flex; flex-wrap: wrap; gap: 12px; margin-block-start: 28px; }
.ml-row--tight { margin-block-start: 0; }
.ml-row--centre { justify-content: center; margin-block-start: 0; }
.ml-stack { display: grid; gap: 14px; justify-items: stretch; }
.ml-export { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 18px; }
.ml-title { margin: 0; font: 700 1.0625rem/1.25 var(--pz-font-display); letter-spacing: -0.01em; color: var(--pz-ink); }
.ml-meta { margin: 4px 0 0; font-size: 0.9375rem; line-height: 1.5; color: var(--pz-ink-soft); }
.ml-pill { --pz-beam-radius: var(--pz-radius-pill); justify-self: start; }
.ml-pill__text { display: block; padding: 10px 18px; font: 600 0.875rem/1.2 var(--pz-font-body); font-variant-numeric: tabular-nums; color: var(--pz-ink); }
.ml-field { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 40px; min-block-size: 180px; padding: 24px; border-radius: var(--pz-radius-container); background: var(--pz-sunken); }
.ml-field[data-layout="column"] { flex-direction: column; gap: 16px; }
.ml-anchor { position: relative; display: inline-flex; }
.ml-card { inline-size: 100%; max-inline-size: 340px; margin-inline: auto; }
.ml-episode { display: grid; justify-items: start; gap: 4px; padding: 18px; }
.ml-episode .pz-btn { margin-block-start: 12px; }
.ml-cover { display: grid; place-items: center; inline-size: 100%; aspect-ratio: 16 / 9; margin-block-end: 12px; border-radius: var(--pz-radius-control); background: linear-gradient(135deg, color-mix(in oklch, var(--pz-primary) 30%, var(--pz-sunken)), color-mix(in oklch, var(--pz-spark) 30%, var(--pz-sunken))); font: 700 3rem/1 var(--pz-font-display); letter-spacing: -0.04em; color: var(--pz-ink); }
.ml-stats { display: grid; gap: 10px; margin: 0; }
.ml-stats__row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-block-end: 10px; border-block-end: 1.5px solid var(--pz-line); }
.ml-stats__row dt { font-size: 0.9375rem; color: var(--pz-ink-soft); }
.ml-stats__row dd { margin: 0; font: 700 1.0625rem/1.2 var(--pz-font-display); font-variant-numeric: tabular-nums; color: var(--pz-ink); }
.ml-refraction { --pz-refraction-height: 360px; }
.ml-show { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 20px; padding: 24px; border-radius: var(--pz-radius-container); background: var(--pz-surface); color: var(--pz-ink); box-shadow: inset 0 0 0 1px var(--pz-line); }
.ml-eyebrow + .ml-title { margin-block-start: 8px; }
</style>
