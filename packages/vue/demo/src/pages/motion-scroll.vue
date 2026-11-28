<script setup lang="ts">
import { h, ref } from "vue";
import type { FunctionalComponent } from "vue";

import Badge from "../../../src/Badge.vue";
import Button from "../../../src/Button.vue";
import Carousel from "../../../src/Carousel.vue";
import Parallax from "../../../src/Parallax.vue";
import ParallaxLayer from "../../../src/ParallaxLayer.vue";
import ScrollProgress from "../../../src/ScrollProgress.vue";
import StickyStory from "../../../src/StickyStory.vue";

// The demo-only layout is the React demo's own stylesheet, so both pages look the same.
import "../../../../../app/prism/demos/motion-scroll.css";

const HOSTILE_TEXT = "<img src=x onerror=alert(1)>";
const SILENCE_LEVEL = 10;
const TEMPLATE_BARS = 12;
const LAST_TEMPLATE = 5;
const ROW = "display: flex; flex-wrap: wrap; gap: 12px; align-items: center";

const HOST_TRACK = [38, 64, 82, 46, 28, 70, 92, 58, 34, 20, 48, 76, 88, 52, 30, 62, 80, 44, 26, 56, 72, 40];
const GUEST_TRACK = [20, 28, 44, 72, 86, 60, 32, 24, 52, 78, 90, 66, 38, 22, 46, 68, 84, 50, 30, 58, 74, 36];
const ROOM_TRACK = [14, 18, 22, 16, 12, 20, 26, 18, 14, 10, 16, 22, 24, 18, 12, 16, 20, 14, 10, 18, 22, 16];
const RAW_TAKE = [52, 78, 8, 6, 8, 64, 88, 46, 6, 8, 6, 8, 70, 84, 40, 8, 6, 58, 90, 62, 8, 6];
const CLEAN_TAKE = [52, 78, 64, 88, 46, 70, 84, 40, 58, 90, 62, 48, 76, 82, 54, 68];
const TRACKS = [
  { name: "Amara", levels: HOST_TRACK },
  { name: "Jonas", levels: GUEST_TRACK },
  { name: "Room", levels: ROOM_TRACK },
];
const DESTINATIONS = ["Apple Podcasts", "Spotify", "Pocket Casts", "Your RSS feed"];

const SHOW_NOTES = [
  "Amara Okafor runs a four-person studio that has shipped a weekly show for three years without anyone working a weekend. In this episode she walks through the calendar that makes it possible.",
  "Monday is for recording. Every guest joins from a browser link and lands on their own track, so a barking dog on one side never costs the other side a take.",
  "Tuesday is for the cut. Tideline trims the dead air first, then the team edits the transcript like a document: delete a sentence and the audio follows.",
  "Wednesday is for listening. One person who was not in the room hears the whole episode at normal speed and writes down every moment their attention drifted.",
  "Thursday at seven in the morning the episode goes out everywhere at once. Friday nobody edits. That rule, Amara says, is the one that saved the show.",
  "Jonas Lindqvist joins for the second half to talk about loudness targets, why he stopped chasing a perfect noise floor, and the one plug-in he would keep if he had to give up the rest.",
];
const TEMPLATES = [
  { name: "Interview", length: "40 to 60 min", parts: "Cold open, intro, three questions, outro", bars: 0 },
  { name: "Solo essay", length: "12 to 20 min", parts: "Hook, argument, one story, sign-off", bars: 3 },
  { name: "Roundtable", length: "45 to 70 min", parts: "Headlines, deep dive, listener mail", bars: 6 },
  { name: "Narrative", length: "25 to 35 min", parts: "Scene, turn, tape, reflection, credits", bars: 9 },
  { name: "Live call-in", length: "60 min", parts: "Welcome, queue, three calls, wrap", bars: 12 },
  { name: "Trailer", length: `90 seconds ${HOSTILE_TEXT}`, parts: "Promise, best clip, date, subscribe", bars: 15 },
];
const STORY = [
  { id: "record", eyebrow: "Monday", title: "Everyone on their own track", content: "Send a link. Guests record in the browser, each on a separate track, with a local backup in case the call drops.", card: "Episode 48 session", badge: "Recording 12:04" },
  { id: "clean", eyebrow: "Tuesday", title: "Cut the silence, keep the pauses", content: "Tideline finds the dead air and leaves the beats that carry meaning. You approve the trim in one pass.", card: "Silence trim", badge: "4 min 12 s removed" },
  { id: "edit", eyebrow: "Wednesday", title: "Edit the words, not the waves", content: "Strike a sentence in the transcript and the audio follows. Filler words go with one click, and nothing is destroyed.", card: "Transcript", badge: "6,412 words" },
  { id: "publish", eyebrow: "Thursday", title: `Out everywhere at seven ${HOSTILE_TEXT}`, content: "Schedule once. The episode, the show notes and the chapter marks reach every directory at the same minute.", card: "Publish", badge: "Thursday 07:00" },
];

/** A strip of level bars. Purely a drawing: the text beside it says what it shows. */
const Waveform: FunctionalComponent<{ levels: ReadonlyArray<number>; tone?: "spark" | "quiet" }> = (props) =>
  h(
    "span",
    { class: "pzp-ms-wave", "data-tone": props.tone, "aria-hidden": "true" },
    props.levels.map((level) =>
      h("span", { "data-silent": level < SILENCE_LEVEL ? "" : undefined, style: { "--pzp-level": `${level}%` } }),
    ),
  );
Waveform.props = ["levels", "tone"];

const templateLevels = (bars: number) => [...HOST_TRACK, ...HOST_TRACK].slice(bars, bars + TEMPLATE_BARS);

const day = ref(STORY[0]?.eyebrow ?? "");
const lastStoryEvent = ref("none yet");
const slide = ref(0);
const hasAutoplay = ref(true);
const isPaused = ref(false);
const storyLength = ref(STORY.length);
const mediaSide = ref<"start" | "end">("end");
const barSize = ref(3);

function onActiveChange(id: string, index: number) {
  day.value = STORY[index]?.eyebrow ?? "";
  lastStoryEvent.value = `activeChange("${id}", ${index})`;
}
</script>

<template>
  <section>
    <h2>ScrollProgress</h2>
    <p>Fills as a page or a scrolling pane is read. Scroll the show notes.</p>
    <div :style="ROW">
      <Button size="sm" variant="quiet" @click="barSize = barSize === 3 ? 8 : 3">Thickness: {{ barSize }}px</Button>
    </div>
    <div class="pzp-ms-reader" role="region" aria-label="Show notes for episode 48" tabindex="0">
      <ScrollProgress source="container" label="Reading progress" :size="barSize" />
      <div class="pzp-ms-reader__text">
        <Badge tone="primary">Episode 48</Badge>
        <h4 class="pzp-ms-reader__title">The four-day studio</h4>
        <p v-for="paragraph in SHOW_NOTES" :key="paragraph">{{ paragraph }}</p>
      </div>
    </div>
  </section>

  <section>
    <h2>Parallax</h2>
    <p>Layers drift at different speeds as the section crosses the viewport.</p>
    <Parallax class="pzp-ms-hero" :depth="36">
      <ParallaxLayer :speed="-1.6" is-decorative class="pzp-ms-hero__glow" />
      <ParallaxLayer :speed="-0.7" is-decorative class="pzp-ms-hero__rings" />
      <ParallaxLayer :speed="0" class="pzp-ms-hero__copy">
        <Badge tone="spark">New in Tideline 3</Badge>
        <h4 class="pzp-ms-hero__title">Cut the silence. Keep the story.</h4>
        <p class="pzp-ms-hero__lede">
          Tideline trims dead air, levels every voice and hands you a transcript you can edit like a document.
        </p>
        <div class="pzp-ms-hero__actions">
          <Button>Start a free show</Button>
          <Button variant="quiet">Hear a sample</Button>
        </div>
      </ParallaxLayer>
      <ParallaxLayer :speed="1.4" is-decorative class="pzp-ms-hero__float">
        <span class="pzp-ms-chip" data-corner="top">
          <Waveform :levels="HOST_TRACK.slice(0, TEMPLATE_BARS)" tone="spark" />
          4 min 12 s trimmed
        </span>
        <span class="pzp-ms-chip" data-corner="bottom">Transcript ready, 6,412 words</span>
      </ParallaxLayer>
    </Parallax>
  </section>

  <section>
    <h2>Carousel</h2>
    <p>Native scroll snapping with buttons, dots, arrow keys and autoplay you can pause.</p>
    <div :style="ROW">
      <span>v-model: {{ slide }}</span>
      <Button size="sm" variant="quiet" @click="slide = 0">Go to first</Button>
      <Button size="sm" variant="quiet" @click="slide = LAST_TEMPLATE">Go to last</Button>
      <Button size="sm" variant="quiet" @click="hasAutoplay = !hasAutoplay">Autoplay: {{ hasAutoplay }}</Button>
      <Button size="sm" variant="quiet" @click="isPaused = !isPaused">Paused from outside: {{ isPaused }}</Button>
    </div>
    <Carousel v-model="slide" class="pzp-ms-carousel" label="Episode templates" :has-autoplay="hasAutoplay" :is-paused="isPaused">
      <template #heading><p class="pzp-ms-carousel__heading">Start from a template</p></template>
      <article v-for="template in TEMPLATES" :key="template.name" class="pzp-ms-template">
        <Waveform :levels="templateLevels(template.bars)" />
        <h4 class="pzp-ms-template__name">{{ template.name }}</h4>
        <p class="pzp-ms-template__parts">{{ template.parts }}</p>
        <div class="pzp-ms-template__foot">
          <span>{{ template.length }}</span>
          <Button size="sm" variant="quiet">Use template</Button>
        </div>
      </article>
    </Carousel>
  </section>

  <section>
    <h2>StickyStory</h2>
    <p>Steps scroll past while the picture for the current step stays pinned.</p>
    <div :style="ROW">
      <span>Last event: {{ lastStoryEvent }}</span>
      <Button size="sm" variant="quiet" @click="mediaSide = mediaSide === 'end' ? 'start' : 'end'">Media side: {{ mediaSide }}</Button>
      <Button size="sm" variant="quiet" @click="storyLength = storyLength === STORY.length ? 2 : STORY.length">Steps: {{ storyLength }}</Button>
    </div>
    <p class="pzp-ms-day">Now showing: {{ day }}</p>
    <StickyStory
      label="A week of making an episode"
      :heading-level="4"
      :steps="STORY.slice(0, storyLength)"
      :media-side="mediaSide"
      @active-change="onActiveChange"
    >
      <template v-for="step in STORY" :key="step.id" #[`media-${step.id}`]>
        <div class="pzp-ms-card">
          <div class="pzp-ms-card__head">
            <strong>{{ step.card }}</strong>
            <Badge tone="primary">{{ step.badge }}</Badge>
          </div>
          <template v-if="step.id === 'record'">
            <div v-for="track in TRACKS" :key="track.name" class="pzp-ms-track">
              <span>{{ track.name }}</span>
              <Waveform :levels="track.levels" />
            </div>
          </template>
          <template v-else-if="step.id === 'clean'">
            <p class="pzp-ms-caption">Raw take, 41 minutes</p>
            <Waveform :levels="RAW_TAKE" tone="quiet" />
            <p class="pzp-ms-caption">Cleaned, 36 min 48 s</p>
            <Waveform :levels="CLEAN_TAKE" tone="spark" />
          </template>
          <template v-else-if="step.id === 'edit'">
            <p class="pzp-ms-line"><b>Amara</b> So the rule is simple. <del>Um, you know,</del> nobody edits on a Friday.</p>
            <p class="pzp-ms-line"><b>Jonas</b> And the show still ships <mark>every single week</mark>, which surprised all of us.</p>
            <p class="pzp-ms-line"><b>Amara</b> <del>Like I said,</del> the trick was cutting the meetings, not the audio.</p>
          </template>
          <ul v-else class="pzp-ms-checks">
            <li v-for="destination in DESTINATIONS" :key="destination"><span aria-hidden="true" />{{ destination }}</li>
          </ul>
        </div>
      </template>
    </StickyStory>
  </section>
</template>
