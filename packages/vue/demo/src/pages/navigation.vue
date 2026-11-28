<script setup lang="ts">
import { computed, ref } from "vue";

import Accordion from "../../../src/Accordion.vue";
import Breadcrumbs from "../../../src/Breadcrumbs.vue";
import Button from "../../../src/Button.vue";
import Menu from "../../../src/Menu.vue";
import Pagination from "../../../src/Pagination.vue";
import SiteNav from "../../../src/SiteNav.vue";
import Stepper from "../../../src/Stepper.vue";
import Tabs from "../../../src/Tabs.vue";
import Tooltip from "../../../src/Tooltip.vue";

const HOSTILE_TEXT = "<img src=x onerror=alert(1)>";
const EPISODE_PAGES = 24;
const EPISODES_PER_PAGE = 10;
const FIRST_OPEN_PAGE = 7;
const FIRST_OPEN_STEP = 2;
const ROW = "display: flex; flex-wrap: wrap; gap: 12px; align-items: center";

const siteLinks = [
  { label: "Episodes", href: "#episodes", isCurrent: true },
  { label: "Guests", href: "#guests" },
  { label: "Listeners", href: "#listeners" },
  { label: "Plans", href: "#plans" },
  { label: `Unsafe ${HOSTILE_TEXT}`, href: "javascript:alert(1)" },
];
const episodeTabs = [
  { id: "notes", label: "Show notes" },
  { id: "guests", label: "Guests" },
  { id: "transcript", label: "Transcript" },
  { id: "clips", label: "Clips", isDisabled: true },
];
const planQuestions = [
  { id: "hours", title: "How many hours can I upload each month?", isDefaultOpen: true },
  { id: "guests", title: "Do guests need their own account?" },
  { id: "cancel", title: "What happens to my episodes if I cancel?" },
  { id: "hostile", title: HOSTILE_TEXT },
];
const episodeTrail = [
  { label: "Shows", href: "#shows" },
  { label: "Low Tide Talks", href: "#low-tide-talks" },
  { label: HOSTILE_TEXT, href: "javascript:alert(1)" },
  { label: "Season 3" },
  { label: "Episode 48: Small teams" },
];
const publishSteps = [
  { id: "record", label: "Record", description: "Two tracks" },
  { id: "edit", label: "Edit", description: "Cut and level" },
  { id: "notes", label: "Show notes", description: "Summary and links" },
  { id: "schedule", label: "Schedule", description: "Pick a release time" },
];
const setupSteps = [
  { id: "name", label: "Name" },
  { id: "artwork", label: "Artwork" },
  { id: "hosts", label: HOSTILE_TEXT },
];
const episodeActions = [
  { id: "rename", label: "Rename episode" },
  { id: "duplicate", label: "Duplicate as draft" },
  { id: "transcript", label: "Download transcript" },
  { id: "unpublish", label: "Unpublish", isDisabled: true },
  { id: "hostile", label: HOSTILE_TEXT },
  { id: "delete", label: "Delete episode", isDanger: true },
];

const tab = ref("notes");
const isSingleOpen = ref(true);
const page = ref(FIRST_OPEN_PAGE);
const siblingCount = ref(1);
const stepIndex = ref(FIRST_OPEN_STEP);
const setupStep = ref("artwork");
const lastAction = ref("");
const side = ref<"top" | "bottom">("top");

const firstEpisode = computed(() => (page.value - 1) * EPISODES_PER_PAGE + 1);
const lastStepIndex = publishSteps.length - 1;

function onMenuSelect(id: string) {
  lastAction.value = episodeActions.find((action) => action.id === id)?.label ?? "";
}
</script>

<template>
  <section>
    <h2>SiteNav</h2>
    <SiteNav :links="siteLinks">
      <template #brand>Tideline</template>
      <template #actions>
        <Button variant="quiet">Sign in</Button>
        <Button>Start a show</Button>
      </template>
    </SiteNav>
    <div style="max-inline-size: 420px">
      <SiteNav :links="siteLinks" label="Narrow" menu-label="Browse"><template #brand>Narrow header</template></SiteNav>
    </div>
  </section>

  <section>
    <h2>Tabs</h2>
    <p id="tabs-state">v-model: {{ tab }}</p>
    <Tabs v-model="tab" label="Episode 48" :items="episodeTabs">
      <template #notes>Amara explains how a four-person studio ships a weekly show without anyone working weekends.</template>
      <template #guests>
        <ul>
          <li>Amara Okafor, producer</li>
          <li>Jonas Lindqvist, sound engineer</li>
        </ul>
      </template>
      <template #transcript>The transcript is ready. 6,412 words, 41 minutes of audio.</template>
      <template #clips>Clips unlock on the Studio plan.</template>
    </Tabs>
  </section>

  <section>
    <h2>Accordion</h2>
    <label><input v-model="isSingleOpen" type="checkbox" /> isSingleOpen</label>
    <Accordion :items="planQuestions" :is-single-open="isSingleOpen">
      <template #hours>Starter includes 10 hours. Studio includes 40, and unused hours roll over for one month.</template>
      <template #guests>No. Send a guest link and they join the recording from their browser.</template>
      <template #cancel>Published episodes stay online for 90 days, and you can export everything at any time.</template>
      <template #hostile="{ item }">Body for: {{ item.title }}</template>
    </Accordion>
  </section>

  <section>
    <h2>Breadcrumbs</h2>
    <Breadcrumbs :items="episodeTrail" />
  </section>

  <section>
    <h2>Pagination</h2>
    <p id="pagination-state" aria-live="polite">
      v-model: {{ page }}. Showing episodes {{ firstEpisode }} to {{ firstEpisode + EPISODES_PER_PAGE - 1 }} of
      {{ EPISODE_PAGES * EPISODES_PER_PAGE }}.
    </p>
    <label>siblingCount <input v-model.number="siblingCount" type="number" min="0" max="4" /></label>
    <Pagination v-model="page" label="Episode pages" :count="EPISODE_PAGES" :sibling-count="siblingCount" />
    <Pagination label="Uncontrolled pages" :count="5" :default-value="2" />
  </section>

  <section>
    <h2>Stepper</h2>
    <Stepper label="Publish an episode" :steps="publishSteps" :value="publishSteps[stepIndex]?.id ?? ''" />
    <div :style="ROW">
      <Button variant="quiet" size="sm" :disabled="stepIndex === 0" @click="stepIndex -= 1">Back</Button>
      <Button size="sm" :disabled="stepIndex === lastStepIndex" @click="stepIndex += 1">Continue</Button>
    </div>
    <p id="stepper-state">Selectable, last step-select: {{ setupStep }}</p>
    <Stepper label="Set up a show" :steps="setupSteps" :value="setupStep" @step-select="setupStep = $event" />
  </section>

  <section>
    <h2>Menu</h2>
    <div :style="ROW">
      <Menu label="Episode actions" :items="episodeActions" @select="onMenuSelect" />
    </div>
    <p id="menu-state" aria-live="polite">{{ lastAction ? `You chose: ${lastAction}.` : "Nothing chosen yet." }}</p>
  </section>

  <section>
    <h2>Tooltip</h2>
    <div :style="ROW">
      <Tooltip content="Listeners can hear this episode from Thursday 07:00." :side="side">
        <Button variant="quiet">Scheduled</Button>
      </Tooltip>
      <Tooltip content="Copies a private link that works for 7 days." side="bottom">
        <Button variant="quiet" aria-describedby="share-note">Share preview</Button>
      </Tooltip>
      <Tooltip :content="HOSTILE_TEXT"><a href="#/navigation">Link with tooltip</a></Tooltip>
      <Button size="sm" variant="quiet" @click="side = side === 'top' ? 'bottom' : 'top'">First tooltip side: {{ side }}</Button>
    </div>
    <p id="share-note">Sharing never changes who can edit.</p>
  </section>
</template>
