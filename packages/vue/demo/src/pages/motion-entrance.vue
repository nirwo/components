<script setup lang="ts">
import { computed, ref } from "vue";

import AnimatedList from "../../../src/AnimatedList.vue";
import Badge from "../../../src/Badge.vue";
import Button from "../../../src/Button.vue";
import Odometer from "../../../src/Odometer.vue";
import Reveal from "../../../src/Reveal.vue";
import RotatingWords from "../../../src/RotatingWords.vue";
import Segmented from "../../../src/Segmented.vue";
import SplitText from "../../../src/SplitText.vue";
import Surface from "../../../src/Surface.vue";
import type { SegmentedOption } from "../../../src/types/core";
import type { RevealVariant, SplitTextBy } from "../../../src/types/motion-entrance";

type QueuedEpisode = { id: string; title: string; guest: string; minutes: number };
type Billing = "monthly" | "yearly";

const HOSTILE = "<img src=x onerror=alert(1)>";
const START_LISTENERS = 12_847;
const EPISODE_DROP_LISTENERS = 1_264;
const SEAT_PRICE: Record<Billing, number> = { monthly: 19, yearly: 15.2 };
const USD = { style: "currency", currency: "USD" } as const;
const ROTATING = ["minutes", "one take", "your browser"];

const QUEUE: ReadonlyArray<QueuedEpisode> = [
  { id: "ep48", title: "The Night Ferry", guest: "with Ines Okafor", minutes: 42 },
  { id: "ep49", title: "Salt and Static", guest: "with Tomas Reyes", minutes: 31 },
  { id: "ep50", title: "A Room With No Echo", guest: "with Priya Nair", minutes: 57 },
  { id: "ep51", title: "Field Notes From the Pier", guest: "solo episode", minutes: 24 },
];
const DRAFTS: ReadonlyArray<QueuedEpisode> = [
  { id: "ep52", title: "What the Tide Leaves", guest: "with Jun Aoki", minutes: 38 },
  { id: "ep53", title: "Low Water, Loud Gulls", guest: "with Mara Lindqvist", minutes: 19 },
  { id: "ep54", title: "Second Take", guest: "listener questions", minutes: 46 },
  { id: "hostile", title: HOSTILE, guest: "hostile input", minutes: 1 },
];
const splitOptions: SegmentedOption<SplitTextBy>[] = [
  { value: "word", label: "Words" },
  { value: "char", label: "Characters" },
  { value: "line", label: "Lines" },
];
const billingOptions: SegmentedOption<Billing>[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];
const revealVariants: { variant: RevealVariant; title: string; note: string }[] = [
  { variant: "rise", title: "Rise", note: "Lifts 16px into place." },
  { variant: "fade", title: "Fade", note: "Opacity only, for dense layouts." },
  { variant: "blur", title: "Blur", note: "Comes into focus as it lands." },
  { variant: "scale", title: "Scale", note: "Grows from 94%, for cards." },
];
const releaseNotes = [
  { tag: "Cleanup", title: "Silence, found for you", body: "Dead air, false starts and long breaths are marked the moment a recording lands." },
  { tag: "Mastering", title: "One loudness for every voice", body: "Each speaker is levelled to the same target, so nobody reaches for the volume." },
  { tag: "Publishing", title: "Out to every app at once", body: "Chapters, transcript and artwork go to the feed in a single export." },
];

const splitBy = ref<SplitTextBy>("word");
const splitRun = ref(0);
const isRotatorPaused = ref(false);
const listeners = ref(START_LISTENERS);
const billing = ref<Billing>("monthly");
const queue = ref<ReadonlyArray<QueuedEpisode>>(QUEUE);

const isQueued = (id: string) => queue.value.some((episode) => episode.id === id);
const nextUp = computed(() => [...DRAFTS, ...QUEUE].find((episode) => !isQueued(episode.id)));
const getEpisodeKey = (episode: QueuedEpisode) => episode.id;

function moveUp(index: number) {
  if (index === 0) return;
  const next = [...queue.value];
  [next[index - 1], next[index]] = [next[index], next[index - 1]];
  queue.value = next;
}

function addEpisode() {
  if (nextUp.value) queue.value = [nextUp.value, ...queue.value];
}

function removeEpisode(id: string) {
  queue.value = queue.value.filter((episode) => episode.id !== id);
}

function sortShortestFirst() {
  queue.value = [...queue.value].sort((a, b) => a.minutes - b.minutes);
}
</script>

<template>
  <section>
    <h2>SplitText</h2>
    <div class="me-stack">
      <SplitText :key="`${splitBy}-${splitRun}`" as="h3" :by="splitBy" text="Cut the silence. Keep the conversation." class="me-headline" />
      <div class="me-row">
        <Segmented v-model="splitBy" label="Split the headline by" :options="splitOptions" />
        <Button variant="quiet" @click="splitRun += 1">Play again</Button>
      </div>
      <SplitText as="p" by="char" :text="`Hostile text stays text: ${HOSTILE}`" :stagger="12" />
    </div>
  </section>

  <section>
    <h2>RotatingWords</h2>
    <div class="me-stack">
      <p class="me-headline">
        Edit your podcast in
        <RotatingWords v-model:is-paused="isRotatorPaused" :words="ROTATING" read-as="minutes, in one take, in your browser" />
      </p>
      <p class="me-note">
        It holds still while you hover or focus the phrase. Press the phrase to pause it for good, and again to resume.
        v-model:is-paused: <output>{{ isRotatorPaused }}</output>
      </p>
      <p class="me-note">Unbound, with hostile text: <RotatingWords :words="[HOSTILE, 'plain text']" :interval="1800" /></p>
    </div>
  </section>

  <section>
    <h2>Odometer</h2>
    <div class="me-stats">
      <Surface class="me-stat">
        <p class="me-stat__label">Listeners this week</p>
        <p class="me-stat__figure"><Odometer :value="listeners" announce="polite" /></p>
        <div class="me-row">
          <Button @click="listeners += 1">New listener</Button>
          <Button variant="quiet" @click="listeners += EPISODE_DROP_LISTENERS">Episode drops</Button>
          <Button variant="quiet" @click="listeners = START_LISTENERS">Reset</Button>
        </div>
      </Surface>
      <Surface class="me-stat">
        <p class="me-stat__label">Tideline Studio, per seat</p>
        <p class="me-stat__figure">
          <Odometer :value="SEAT_PRICE[billing]" :format="USD" announce="polite" />
          <span class="me-stat__unit"> a month</span>
        </p>
        <Segmented v-model="billing" label="Billing period" :options="billingOptions" />
      </Surface>
    </div>
  </section>

  <section>
    <h2>AnimatedList</h2>
    <div class="me-stack">
      <div class="me-row">
        <Button :disabled="!nextUp" @click="addEpisode">Add episode</Button>
        <Button variant="quiet" @click="sortShortestFirst">Shortest first</Button>
        <Button variant="quiet" @click="queue = [...queue].reverse()">Reverse</Button>
      </div>
      <AnimatedList as="ol" label="Publishing queue" :items="queue" :get-key="getEpisodeKey">
        <template #default="{ item, index }">
          <Surface class="me-episode">
            <span class="me-episode__slot" aria-hidden="true">{{ index + 1 }}</span>
            <span class="me-episode__text">
              <strong>{{ item.title }}</strong>
              <span>{{ item.guest }} · {{ item.minutes }} min</span>
            </span>
            <span class="me-episode__actions">
              <Button variant="quiet" :aria-disabled="index === 0 ? true : undefined" :aria-label="`Move ${item.title} up`" @click="moveUp(index)">
                Up
              </Button>
              <Button variant="quiet" :aria-label="`Remove ${item.title} from the queue`" @click="removeEpisode(item.id)">Remove</Button>
            </span>
          </Surface>
        </template>
      </AnimatedList>
      <p class="me-note">Order: <output>{{ queue.map((episode) => episode.id).join(", ") }}</output></p>
    </div>
  </section>

  <section>
    <h2>Reveal</h2>
    <div class="me-stack">
      <Reveal as="ul" stagger class="me-notes">
        <li v-for="note in releaseNotes" :key="note.title">
          <Surface class="me-note-card">
            <Badge tone="primary">{{ note.tag }}</Badge>
            <strong>{{ note.title }}</strong>
            <span>{{ note.body }}</span>
          </Surface>
        </li>
      </Reveal>
      <ul class="me-variants">
        <Reveal v-for="item in revealVariants" :key="item.variant" as="li" :variant="item.variant" :once="false">
          <Surface tone="sunken" class="me-variant">
            <strong>{{ item.title }}</strong>
            <span>{{ item.note }}</span>
          </Surface>
        </Reveal>
      </ul>
    </div>
  </section>
</template>

<style>
/* Layout for this demo page only; none of it is part of Prism. */
.me-note { margin: 0; color: var(--pz-ink-soft); font-size: 0.9375rem; line-height: 1.5; }
.me-stack {
  display: grid;
  gap: 20px;
}
.me-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.me-headline {
  max-inline-size: 18ch;
  margin: 0;
  font: 750 clamp(1.9rem, 5vw, 3.25rem) / 1.04 var(--pz-font-display);
  letter-spacing: -0.03em;
}
.me-stats {
  display: grid;
  gap: 16px;
}
.me-stat {
  display: grid;
  gap: 12px;
  padding: 20px;
}
.me-stat__label {
  margin: 0;
  font-size: 0.875rem;
  color: var(--pz-ink-soft);
}
.me-stat__figure {
  margin: 0;
  font: 750 clamp(2.25rem, 6vw, 3rem) / 1.1 var(--pz-font-display);
  letter-spacing: -0.02em;
}
.me-stat__unit {
  font: 500 1rem/1 var(--pz-font-body);
  letter-spacing: 0;
  color: var(--pz-ink-soft);
}
.me-episode {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 12px 12px 12px 16px;
}
.me-episode__slot {
  display: grid;
  place-items: center;
  inline-size: 32px;
  block-size: 32px;
  border-radius: var(--pz-radius-pill);
  background: color-mix(in oklch, var(--pz-primary) 16%, var(--pz-sunken));
  font: 700 0.875rem/1 var(--pz-font-body);
  font-variant-numeric: tabular-nums;
}
.me-episode__text {
  display: grid;
  gap: 2px;
  min-inline-size: 0;
}
.me-episode__text span {
  font-size: 0.875rem;
  color: var(--pz-ink-soft);
}
.me-notes,
.me-variants {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.me-note-card,
.me-variant {
  display: grid;
  gap: 8px;
  align-content: start;
  justify-items: start;
  block-size: 100%;
  box-sizing: border-box;
  padding: 20px;
}
.me-note-card span:last-child,
.me-variant span {
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--pz-ink-soft);
}
.me-episode__actions {
  display: flex;
  gap: 8px;
}
@media (max-width: 520px) {
  .me-episode {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .me-episode__actions {
    grid-column: 1 / -1;
  }
}
</style>
