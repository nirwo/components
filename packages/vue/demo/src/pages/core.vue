<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

import AvatarStack from "../../../src/AvatarStack.vue";
import Badge from "../../../src/Badge.vue";
import Bento from "../../../src/Bento.vue";
import BentoCell from "../../../src/BentoCell.vue";
import Button from "../../../src/Button.vue";
import Checkbox from "../../../src/Checkbox.vue";
import CommandPalette from "../../../src/CommandPalette.vue";
import Dialog from "../../../src/Dialog.vue";
import Dock from "../../../src/Dock.vue";
import Field from "../../../src/Field.vue";
import Marquee from "../../../src/Marquee.vue";
import Meter from "../../../src/Meter.vue";
import OrbitTimeline from "../../../src/OrbitTimeline.vue";
import PrismScope from "../../../src/PrismScope.vue";
import PromptBox from "../../../src/PromptBox.vue";
import Segmented from "../../../src/Segmented.vue";
import Slider from "../../../src/Slider.vue";
import Sparkline from "../../../src/Sparkline.vue";
import Spinner from "../../../src/Spinner.vue";
import SpotlightSurface from "../../../src/SpotlightSurface.vue";
import Surface from "../../../src/Surface.vue";
import Switch from "../../../src/Switch.vue";
import type { Command, DockItem, OrbitStep, Person, SegmentedOption } from "../../../src/types/core";

type Visibility = "public" | "members" | "private";

const METER_STEP = 12;
const PERCENT = 100;
const HUE_TRACK = "linear-gradient(to right in oklch longer hue, oklch(62% 0.2 0), oklch(62% 0.2 360))";
const HOSTILE = "<img src=x onerror=alert(1)>";
const ICON_PATHS: Record<string, string> = {
  episodes: "M4 6h16M4 12h16M4 18h10",
  record: "M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3",
  listeners: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  guests: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
};

const visibilityOptions: SegmentedOption<Visibility>[] = [
  { value: "public", label: "Public" },
  { value: "members", label: "Members" },
  { value: "private", label: "Private" },
];
const hostileOptions: SegmentedOption[] = [
  { value: "safe", label: "Plain" },
  { value: "hostile", label: HOSTILE },
];
const dockItems: DockItem[] = ["Episodes", "Record", "Listeners", "Guests", "Settings"].map((label) => ({
  id: label.toLowerCase(),
  label,
}));
const commands: Command[] = [
  { id: "new", label: "New episode", hint: "N" },
  { id: "publish", label: "Publish episode 48" },
  { id: "notes", label: "Draft show notes" },
  { id: "invite", label: "Invite a guest" },
  { id: "export", label: "Export listener stats" },
  { id: "theme", label: "Switch light and dark" },
  { id: "hostile", label: HOSTILE },
];
const steps: OrbitStep[] = [
  { id: "record", label: "Record", detail: "Two tracks, 54 minutes." },
  { id: "edit", label: "Edit", detail: "Cut to 41 minutes." },
  { id: "master", label: "Master", detail: "Levelled to -16 LUFS." },
  { id: "review", label: "Review", detail: "Waiting on the guest." },
  { id: "publish", label: "Publish", detail: "Goes out Thursday 07:00." },
];
const topics = ["Small teams", "Pricing", "Hiring", "Design systems", "Remote work", "Fundraising", "Burnout", "Open source"];
const people: Person[] = ["Amara Okafor", "Jonas Lindqvist", "Mei Tanaka", "Rafael Souza", "Priya Nair", "Tom Becker"].map(
  (name) => ({ name }),
);
const listens = [820, 910, 880, 1040, 1010, 1190, 1150, 1320, 1280, 1460, 1390, 1580, 1710, 1840];
const listeningTimes = [41, 38, 44, 52, 47, 58, 63];

const hue = ref(265);
const clicks = ref(0);
const title = ref("Why small teams ship faster");
const hasTitleError = ref(false);
const isTrimming = ref(true);
const isExplicit = ref(false);
const visibility = ref<Visibility>("members");
const loudness = ref(-16);
const upload = ref(38);
const isDialogOpen = ref(false);
const isPaletteOpen = ref(false);
const activeDockId = ref("episodes");
const step = ref("master");
const maxFaces = ref(4);
const lastEvent = ref("none yet");

const listensFormat = (value: number) => value.toLocaleString("en-US");
const titleError = computed(() => (hasTitleError.value ? "Add a title before you publish." : undefined));

function log(name: string, detail?: string) {
  lastEvent.value = detail === undefined ? name : `${name}: ${detail}`;
}

function selectDockItem(id: string) {
  activeDockId.value = id;
  log("Dock select", id);
}

function onShortcut(event: KeyboardEvent) {
  if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
  event.preventDefault();
  isPaletteOpen.value = true;
}

onMounted(() => window.addEventListener("keydown", onShortcut));
onBeforeUnmount(() => window.removeEventListener("keydown", onShortcut));
</script>

<template>
  <p role="status" style="position: sticky; inset-block-start: 0; z-index: 1; margin: 0; padding: 12px 0; background: var(--pz-ground)">
    Last event: {{ lastEvent }}
  </p>
  <section>
    <h2>PrismScope (hue {{ hue }})</h2>
    <PrismScope :hue="hue" scheme="dark" style="padding: 16px; background: var(--pz-ground)">
      <Badge tone="primary">Tideline Studio</Badge>
    </PrismScope>
    <Slider v-model="hue" label="Brand hue" :min="0" :max="360" :format="(value) => `${value}°`" :track="HUE_TRACK" />
  </section>
  <section>
    <h2>Surface</h2>
    <Surface><p>Episode 48 is ready to publish.</p></Surface>
    <Surface tone="sunken"><p>Drafts are only visible to your team.</p></Surface>
  </section>
  <section>
    <h2>SpotlightSurface</h2>
    <SpotlightSurface><p>Move the pointer across this panel.</p></SpotlightSurface>
  </section>
  <section>
    <h2>Button (clicks: {{ clicks }})</h2>
    <div style="display: flex; flex-wrap: wrap; gap: 12px">
      <Button @click="clicks += 1">Publish</Button>
      <Button variant="spark">Go live</Button>
      <Button variant="quiet">Save draft</Button>
      <Button variant="glass">Open commands</Button>
      <Button variant="danger">Delete episode</Button>
      <Button size="sm">Add guest</Button>
      <Button disabled>Publishing</Button>
      <Button href="#/core" variant="quiet">Link</Button>
    </div>
  </section>
  <section>
    <h2>Badge</h2>
    <div style="display: flex; flex-wrap: wrap; gap: 12px">
      <Badge>Draft</Badge>
      <Badge tone="primary">Scheduled</Badge>
      <Badge tone="spark">Live</Badge>
      <Badge tone="danger">Failed</Badge>
    </div>
  </section>
  <section>
    <h2>Field (v-model: {{ title }})</h2>
    <Field v-model="title" label="Title" hint="Shown in podcast apps." :error="titleError" name="title" />
    <Field id="episode-slug" label="Web address" default-value="small teams" error="Use letters, numbers and dashes only." />
    <p><Button variant="quiet" size="sm" @click="hasTitleError = !hasTitleError">Toggle title error</Button></p>
  </section>
  <section>
    <h2>Switch (v-model: {{ isTrimming }})</h2>
    <Switch v-model="isTrimming" label="Trim silences" />
    <Switch label="Level voices (uncontrolled)" default-checked />
  </section>
  <section>
    <h2>Checkbox (v-model: {{ isExplicit }})</h2>
    <Checkbox v-model="isExplicit" label="Contains explicit language" name="explicit" />
  </section>
  <section>
    <h2>Segmented (v-model: {{ visibility }})</h2>
    <Segmented v-model="visibility" label="Who can listen" :options="visibilityOptions" />
  </section>
  <section>
    <h2>Slider (v-model: {{ loudness }})</h2>
    <Slider v-model="loudness" label="Loudness target" :min="-24" :max="-12" :format="(value) => `${value} LUFS`" />
    <Slider label="Intro length (uncontrolled)" :max="30" :default-value="8" :format="(value) => `${value} s`" />
  </section>
  <section>
    <h2>Meter</h2>
    <Meter label="Storage" :value="462" :max="500" value-text="462 of 500 MB" />
    <Meter label="Upload" :value="upload" />
    <p><Button variant="quiet" size="sm" @click="upload = (upload + METER_STEP) % PERCENT">Upload 12% more</Button></p>
  </section>
  <section>
    <h2>Dialog (v-model:open: {{ isDialogOpen }})</h2>
    <p><Button variant="quiet" @click="isDialogOpen = true">Delete episode</Button></p>
    <Dialog v-model:open="isDialogOpen" title="Delete episode 48?" @close="log('Dialog close')">
      The audio and its listener stats are removed for everyone. This cannot be undone.
      <template #actions>
        <Button variant="quiet" @click="isDialogOpen = false">Keep episode</Button>
        <Button variant="danger" @click="isDialogOpen = false">Delete episode</Button>
      </template>
    </Dialog>
  </section>
  <section>
    <h2>Dock (active: {{ activeDockId }})</h2>
    <div>
      <Dock label="Studio" :items="dockItems" :active-id="activeDockId" @select="selectDockItem">
        <template v-for="item in dockItems" :key="item.id" #[item.id]>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path :d="ICON_PATHS[item.id]" />
          </svg>
        </template>
      </Dock>
    </div>
  </section>
  <section>
    <h2>PromptBox</h2>
    <PromptBox label="Ask about this episode" placeholder="Draft show notes for episode 48" @send="log('PromptBox send', $event)" />
  </section>
  <section>
    <h2>CommandPalette (v-model:open: {{ isPaletteOpen }})</h2>
    <p><Button variant="glass" @click="isPaletteOpen = true">Open commands</Button> or press Ctrl K / ⌘K</p>
    <CommandPalette
      v-model:open="isPaletteOpen"
      label="Commands"
      :commands="commands"
      placeholder="Search commands"
      @run="log('CommandPalette run', $event)"
    />
  </section>
  <section>
    <h2>OrbitTimeline (v-model: {{ step }})</h2>
    <OrbitTimeline v-model="step" label="Episode pipeline" :steps="steps" :size="280" />
  </section>
  <section>
    <h2>Marquee</h2>
    <Marquee :duration="36">
      <Badge v-for="topic in topics" :key="topic" tone="primary">{{ topic }}</Badge>
    </Marquee>
  </section>
  <section>
    <h2>Bento</h2>
    <Bento>
      <BentoCell :span="4"><Surface><p>Episode 48: Why small teams ship faster</p></Surface></BentoCell>
      <BentoCell><Surface tone="sunken"><p>41 minutes</p></Surface></BentoCell>
      <BentoCell :span="3"><Surface><p>1,840 listens yesterday</p></Surface></BentoCell>
      <BentoCell :span="3"><Surface><p>Next recording: Thursday 14:00</p></Surface></BentoCell>
    </Bento>
  </section>
  <section>
    <h2>AvatarStack (max: {{ maxFaces }})</h2>
    <AvatarStack label="Guests this season" :people="people" :max="maxFaces" />
    <p><Button variant="quiet" size="sm" @click="maxFaces = maxFaces === 4 ? 6 : 4">Toggle max</Button></p>
  </section>
  <section>
    <h2>Spinner</h2>
    <Spinner label="Syncing stats" />
    <Spinner label="Uploading audio" :is-label-visible="false" />
  </section>
  <section>
    <h2>Sparkline</h2>
    <Sparkline label="Listens per day, last 14 days" :values="listens" :format="listensFormat" />
    <Sparkline label="Average listening time, last 7 episodes" :values="listeningTimes" :format="(value) => `${value} min`" />
  </section>
  <section>
    <h2>Hostile input</h2>
    <p><Badge>{{ HOSTILE }}</Badge></p>
    <Segmented label="Text stays text" :options="hostileOptions" />
    <p><Button href="javascript:alert(1)" variant="quiet">Refused link</Button></p>
  </section>
</template>
