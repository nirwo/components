<script setup lang="ts">
import { computed, ref } from "vue";

import BarChart from "../../../src/BarChart.vue";
import Button from "../../../src/Button.vue";
import CodeBlock from "../../../src/CodeBlock.vue";
import CompareSlider from "../../../src/CompareSlider.vue";
import DataTable from "../../../src/DataTable.vue";
import DonutChart from "../../../src/DonutChart.vue";
import KeyValueList from "../../../src/KeyValueList.vue";
import MediaCard from "../../../src/MediaCard.vue";
import StatCard from "../../../src/StatCard.vue";
import Tag from "../../../src/Tag.vue";
import Timeline from "../../../src/Timeline.vue";
import type {
  BarChartItem,
  DataTableColumn,
  DataTableSort,
  DonutSegment,
  KeyValueItem,
  TimelineItem,
} from "../../../src/types/display";

interface Episode {
  id: string;
  number: number;
  title: string;
  guest: string;
  published: string;
  publishedLabel: string;
  listens: number;
  completion: number;
}

const HOSTILE_TEXT = "<img src=x onerror=alert(1)>";
const thousands = new Intl.NumberFormat("en-US");
const formatCount = (value: number) => thousands.format(value);

const EPISODES: ReadonlyArray<Episode> = [
  { id: "e48", number: 48, title: "Pricing a show nobody asked for", guest: "Amara Okafor", published: "2026-11-19", publishedLabel: "19 Nov", listens: 4210, completion: 71 },
  { id: "e47", number: 47, title: "What a two-person edit really costs", guest: "Jonas Lindqvist", published: "2026-11-12", publishedLabel: "12 Nov", listens: 6890, completion: 64 },
  { id: "e46", number: 46, title: "Cold opens that earn the next minute", guest: "Mei Tanaka", published: "2026-11-05", publishedLabel: "5 Nov", listens: 9340, completion: 78 },
  { id: "e45", number: 45, title: "Recording in a room that fights back", guest: "Rafael Souza", published: "2026-10-29", publishedLabel: "29 Oct", listens: 5120, completion: 58 },
  { id: "e44", number: 44, title: "Listener mail, the long edition", guest: "Priya Nair", published: "2026-10-22", publishedLabel: "22 Oct", listens: 7760, completion: 82 },
];
const HOSTILE_EPISODE: Episode = { id: "e0", number: 0, title: HOSTILE_TEXT, guest: HOSTILE_TEXT, published: "2026-10-01", publishedLabel: HOSTILE_TEXT, listens: 0, completion: 0 };

const EPISODE_COLUMNS: ReadonlyArray<DataTableColumn<Episode>> = [
  { id: "number", header: "No.", cell: (episode) => episode.number, sortValue: (episode) => episode.number, isNumeric: true },
  { id: "title", header: "Episode", cell: (episode) => episode.title, sortValue: (episode) => episode.title, isRowHeader: true },
  { id: "guest", header: "Guest", cell: (episode) => episode.guest },
  { id: "published", header: "Published", sortValue: (episode) => episode.published },
  { id: "listens", header: "Listens", cell: (episode) => formatCount(episode.listens), sortValue: (episode) => episode.listens, isNumeric: true },
  { id: "completion", header: "Finished", cell: (episode) => `${episode.completion}%`, sortValue: (episode) => episode.completion, isNumeric: true },
];

const WEEKLY_LISTENS: ReadonlyArray<BarChartItem> = [
  { label: "Mon", value: 1840 },
  { label: "Tue", value: 2310 },
  { label: "Wed", value: 1990 },
  { label: "Thu", value: 3420 },
  { label: "Fri", value: 2760 },
  { label: "Sat", value: 1480 },
  { label: "Sun", value: 920, isCurrent: true },
];
const SUNDAY_STEP = 500;

const LISTENING_APPS: ReadonlyArray<DonutSegment> = [
  { label: "Tideline player", value: 18400 },
  { label: "Phone podcast apps", value: 14900 },
  { label: "Smart speakers", value: 6200 },
  { label: "Web embeds", value: 3700 },
];
const EXTRA_APPS: ReadonlyArray<DonutSegment> = [{ label: "Car dashboards", value: 2100 }, { label: "Smart watches", value: 900 }];

const EPISODE_HISTORY: ReadonlyArray<TimelineItem> = [
  { id: "review", title: "Sent to the guest for review", date: "Today, 09:12", dateTime: "2026-11-27T09:12", isCurrent: true },
  { id: "master", title: "Mastered and levelled", date: "25 November", dateTime: "2026-11-25", description: "Loudness set to match the rest of the season." },
  { id: "edit", title: "Edit finished at 41 minutes", date: "24 November", dateTime: "2026-11-24" },
  { id: "record", title: "Recorded with two tracks", date: "20 November", dateTime: "2026-11-20", description: "54 minutes of tape, one retake of the intro." },
];

const INITIAL_TOPICS = ["Pricing", "Small teams", "Listener mail", "Sound design", "Interviews"];

const EPISODE_DETAILS: ReadonlyArray<KeyValueItem> = [
  { label: "Title", value: "Pricing a show nobody asked for" },
  { label: "Guest", value: "Amara Okafor" },
  { label: "Length", value: "41 minutes" },
  { label: "Plan", value: "Studio, billed yearly" },
  { label: "Feed address", value: "tideline.example/shows/the-long-edit/feed.xml" },
  { label: "Sponsor", value: "" },
];

const EMBED_SNIPPET = `<iframe
  src="https://tideline.example/embed/the-long-edit/48?theme=auto&autoplay=false"
  title="The Long Edit, episode 48"
  width="100%"
  height="180"
  loading="lazy"
></iframe>`;

const RAW_LEVELS = [18, 42, 96, 30, 12, 64, 100, 22, 8, 38, 88, 16, 54, 92, 14, 28, 76, 10, 46, 98, 20, 34, 70, 12];
const MASTERED_LEVELS = [52, 64, 78, 58, 48, 70, 80, 54, 46, 62, 76, 50, 66, 78, 50, 56, 72, 48, 64, 80, 54, 60, 72, 50];

const GRID = "display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 16px";
const COVER = "display: grid; place-items: center; background: var(--pz-sunken); color: var(--pz-ink); font: 700 2.5rem/1 var(--pz-font-display)";
const WAVE = "display: flex; align-items: center; gap: 3px; block-size: 160px; padding: 44px 16px 16px; box-sizing: border-box";
const TAG_LIST = "display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none";
const waveStyle = (tone: "raw" | "mastered") => `${WAVE}; background: var(${tone === "raw" ? "--pz-sunken" : "--pz-surface"})`;
const waveBar = (level: number, tone: "raw" | "mastered") =>
  `flex: 1; block-size: ${level}%; border-radius: var(--pz-radius-pill); background: var(${tone === "raw" ? "--pz-ink-soft" : "--pz-primary"})`;

const isHostile = ref(false);
const sort = ref<DataTableSort | null>({ columnId: "listens", direction: "descending" });
const episodes = computed(() => (isHostile.value ? [...EPISODES, HOSTILE_EPISODE] : EPISODES));
const sundayExtra = ref(0);
const weekly = computed(() =>
  WEEKLY_LISTENS.map((item) => (item.isCurrent ? { ...item, value: item.value + sundayExtra.value } : item)),
);
const hasExtraApps = ref(false);
const apps = computed(() => (hasExtraApps.value ? [...LISTENING_APPS, ...EXTRA_APPS] : LISTENING_APPS));
const isSaved = ref(false);
const topics = ref(INITIAL_TOPICS);
const lastRemoved = ref("none");
const position = ref(45);
const cardHref = computed(() => (isHostile.value ? "javascript:alert(1)" : "#/display"));
const firstTopic = computed(() => (isHostile.value ? HOSTILE_TEXT : "Season 3"));

function removeTopic(topic: string) {
  topics.value = topics.value.filter((item) => item !== topic);
  lastRemoved.value = topic;
}
</script>

<template>
  <section>
    <h2>Hostile input</h2>
    <div>
      <Button id="hostile" variant="quiet" size="sm" :aria-pressed="isHostile" @click="isHostile = !isHostile">
        Hostile text and link: {{ isHostile ? "on" : "off" }}
      </Button>
    </div>
  </section>

  <section>
    <h2>DataTable</h2>
    <p id="sort-state">v-model:sort: {{ sort ? `${sort.columnId} ${sort.direction}` : "none" }}</p>
    <DataTable
      v-model:sort="sort"
      caption="Recent episodes of The Long Edit"
      :columns="EPISODE_COLUMNS"
      :rows="episodes"
      :get-row-id="(episode) => episode.id"
    >
      <template #cell-published="{ row }">
        <time :datetime="row.published">{{ row.publishedLabel }}</time>
      </template>
    </DataTable>
    <DataTable
      caption="Drafts waiting for a guest (uncontrolled, hidden caption, no rows)"
      is-caption-hidden
      :columns="EPISODE_COLUMNS"
      :rows="[]"
      :get-row-id="(episode) => episode.id"
      :default-sort="{ columnId: 'title', direction: 'ascending' }"
      empty-message="No drafts are waiting."
    />
  </section>

  <section>
    <h2>BarChart</h2>
    <div>
      <Button id="more-sunday" variant="quiet" size="sm" @click="sundayExtra += SUNDAY_STEP">Add 500 Sunday listens</Button>
    </div>
    <BarChart
      label="Listens this week"
      :data="weekly"
      :format="formatCount"
      category-header="Day"
      value-header="Listens"
      current-label="today, so far"
    />
  </section>

  <section>
    <h2>DonutChart</h2>
    <div>
      <Button id="more-apps" variant="quiet" size="sm" :aria-pressed="hasExtraApps" @click="hasExtraApps = !hasExtraApps">
        Six segments (folds into Other)
      </Button>
    </div>
    <DonutChart label="Listens by app, November" :segments="apps" total-label="listens" :format="formatCount" />
  </section>

  <section>
    <h2>StatCard</h2>
    <div :style="GRID">
      <StatCard label="Listens this week" value="14,720" :change="{ direction: 'up', amount: '12%', comparison: 'on last week' }">
        <svg viewBox="0 0 120 32" preserveAspectRatio="none" role="img" aria-label="Daily listens, rising over 14 days" style="display: block; inline-size: 100%; block-size: 48px">
          <polyline points="0,30 20,26 40,27 60,18 80,14 100,9 120,2" fill="none" stroke="var(--pz-primary)" stroke-width="2" />
        </svg>
      </StatCard>
      <StatCard label="Average time listened" value="27 min" :change="{ direction: 'down', amount: '2 min', comparison: 'on last week' }" />
      <StatCard label="Paying subscribers" :change="{ direction: 'flat', amount: '0', comparison: 'since last week' }">
        <template #value><strong>318</strong></template>
      </StatCard>
    </div>
  </section>

  <section>
    <h2>MediaCard (saved: {{ isSaved }})</h2>
    <div :style="GRID">
      <MediaCard
        title="Pricing a show nobody asked for"
        :href="cardHref"
        description="Amara Okafor on charging for a podcast before it has an audience, and the three numbers she watched instead of downloads."
        meta="41 minutes, out 19 November"
      >
        <template #media><span :style="COVER">48</span></template>
        <template #action>
          <Button id="save" variant="quiet" size="sm" :aria-pressed="isSaved" @click="isSaved = !isSaved">
            {{ isSaved ? "Saved" : "Save for later" }}
          </Button>
        </template>
      </MediaCard>
      <MediaCard
        title="What a two-person edit really costs"
        href="#/display"
        description="Jonas Lindqvist adds up the hours behind one finished episode."
        :heading-level="4"
      >
        <template #media><span :style="COVER">47</span></template>
        <template #meta><time datetime="2026-11-12">36 minutes, out 12 November</time></template>
      </MediaCard>
    </div>
  </section>

  <section>
    <h2>Tag (last remove: {{ lastRemoved }})</h2>
    <ul :style="TAG_LIST" aria-label="Topics on episode 48">
      <li v-for="(topic, index) in topics" :key="topic">
        <Tag :label="topic" :has-dot="index === 0" is-removable @remove="removeTopic(topic)" />
      </li>
      <li><Tag :label="firstTopic" /></li>
    </ul>
    <div>
      <Button id="topics-back" variant="quiet" size="sm" :disabled="topics.length === INITIAL_TOPICS.length" @click="topics = INITIAL_TOPICS">
        Put topics back
      </Button>
    </div>
  </section>

  <section>
    <h2>CompareSlider (v-model: {{ position }})</h2>
    <CompareSlider
      v-model="position"
      label="Compare the raw recording with the mastered version"
      before-label="Raw"
      after-label="Mastered"
    >
      <template #before>
        <div :style="waveStyle('raw')"><span v-for="(level, index) in RAW_LEVELS" :key="index" :style="waveBar(level, 'raw')" /></div>
      </template>
      <template #after>
        <div :style="waveStyle('mastered')"><span v-for="(level, index) in MASTERED_LEVELS" :key="index" :style="waveBar(level, 'mastered')" /></div>
      </template>
    </CompareSlider>
    <h2>CompareSlider (uncontrolled)</h2>
    <CompareSlider label="Compare two covers" :default-value="30">
      <template #before><div :style="waveStyle('raw')" /></template>
      <template #after><div :style="waveStyle('mastered')" /></template>
    </CompareSlider>
  </section>

  <section>
    <h2>Timeline</h2>
    <Timeline label="Episode 48 history" :items="EPISODE_HISTORY" current-label="Now">
      <template #review="{ item }">
        <p style="margin: 0"><strong>Amara</strong> has until Monday to ask for changes ({{ item.date }}).</p>
      </template>
    </Timeline>
    <Timeline label="Episode 49 history" :items="[]" />
  </section>

  <section>
    <h2>KeyValueList</h2>
    <KeyValueList label="Episode 48 details" :items="EPISODE_DETAILS" empty-value="No sponsor yet" />
    <KeyValueList label="Episode 48 details, with a value slot" :items="EPISODE_DETAILS.slice(0, 2)">
      <template #value="{ item, index }"><em>{{ index + 1 }}. {{ item.value }}</em></template>
    </KeyValueList>
  </section>

  <section>
    <h2>CodeBlock</h2>
    <CodeBlock :code="EMBED_SNIPPET" filename="embed.html" copy-label="Copy code" />
    <CodeBlock :code="isHostile ? HOSTILE_TEXT : 'npm install prism'" />
  </section>
</template>
