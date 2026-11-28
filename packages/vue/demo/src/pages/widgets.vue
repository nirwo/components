<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";

import ActivityFeed from "../../../src/ActivityFeed.vue";
import Button from "../../../src/Button.vue";
import ChatThread from "../../../src/ChatThread.vue";
import GoalRings from "../../../src/GoalRings.vue";
import Heatmap from "../../../src/Heatmap.vue";
import Leaderboard from "../../../src/Leaderboard.vue";
import LiveCounter from "../../../src/LiveCounter.vue";
import NotificationStack from "../../../src/NotificationStack.vue";
import PlanUsage from "../../../src/PlanUsage.vue";
import RevenueCard from "../../../src/RevenueCard.vue";
import UptimeBars from "../../../src/UptimeBars.vue";

import type * as Widgets from "../../../src/types/widgets";

const HOSTILE = "<img src=x onerror=alert(1)>";
const MS_PER_DAY = 86_400_000;
const HEATMAP_START = Date.UTC(2026, 7, 31);
const TICK_MS = 2_000;
const WORD_MS = 90;
const DRIFT = [7, -3, 12, 4, -9, 6, -2, 15, -11, 3];
const CANNED_REPLY =
  "Here is a first pass: three chapters at 00:00, 12:40 and 31:15, a two-sentence summary, and links for everything the guest mentioned. Tell me which part to tighten.";

const thousands = new Intl.NumberFormat("en-US");
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const count = (value: number) => thousands.format(value);
const money = (amount: number) => dollars.format(amount);

const history = (incidents: Record<number, Widgets.UptimeDayState>) =>
  Array.from({ length: 30 }, (_, day) => incidents[day] ?? "ok");
const allServices: Widgets.UptimeService[] = [
  { id: "player", name: "Episode player", days: history({}) },
  { id: "uploads", name: "Audio uploads", days: history({ 11: "degraded", 12: "down", 13: "degraded" }) },
  { id: "feeds", name: "Podcast feeds", days: history({ 24: "degraded" }) },
  { id: "transcripts", name: `Transcripts ${HOSTILE}`, days: history({ 4: "down", 19: "degraded", 20: "degraded" }) },
];
const serviceCount = ref(allServices.length);
const services = computed(() => allServices.slice(0, serviceCount.value));

const listeners = ref(1284);
const isPaused = ref(false);
let step = 0;
let ticker: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  ticker = setInterval(() => {
    step += 1;
    listeners.value += DRIFT[step % DRIFT.length];
  }, TICK_MS);
});

const storageUsed = ref(46.8);
const planLines = computed<Widgets.PlanUsageLine[]>(() => [
  { id: "storage", label: "Audio storage", used: storageUsed.value, limit: 50, unit: "GB" },
  { id: "episodes", label: "Episodes published this month", used: 6, limit: 12 },
  { id: "transcripts", label: "Transcript minutes", used: 568, limit: 600 },
  { id: "seats", label: "Team seats", used: 3, limit: 5 },
]);

const NOTIFICATIONS: Widgets.StackNotification[] = [
  { id: "n1", title: "Mei Tanaka approved her episode", body: "Episode 48 is cleared to publish on Thursday.", time: "12 minutes ago", dateTime: "2026-11-27T09:48:00Z", isUnread: true },
  { id: "n2", title: "Audio storage is 94% full", body: "Remove old raw recordings or move to a larger plan.", time: "1 hour ago", dateTime: "2026-11-27T09:00:00Z", isUnread: true },
  { id: "n3", title: `Transcript ready for episode 47 ${HOSTILE}`, time: "Yesterday at 16:20", dateTime: "2026-11-26T16:20:00Z", isUnread: false },
  { id: "n4", title: "Rafael Souza accepted your guest invitation", body: "He suggested recording on 3 December.", time: "Tuesday at 11:05", dateTime: "2026-11-24T11:05:00Z", isUnread: false },
];
const notifications = ref(NOTIFICATIONS);
const lastInboxEvent = ref("none");
function dismiss(id: string) {
  lastInboxEvent.value = `dismiss ${id}`;
  notifications.value = notifications.value.filter((item) => item.id !== id);
}
function markAllRead() {
  lastInboxEvent.value = "markAllRead";
  notifications.value = notifications.value.map((item) => ({ ...item, isUnread: false }));
}

const hosts = ref<Widgets.LeaderboardEntry[]>([
  { id: "amara", name: "Amara Okafor", score: 61200, movement: 1 },
  { id: "jonas", name: "Jonas Lindqvist", score: 58940, movement: -1 },
  { id: "priya", name: "Priya Nair", score: 44310, movement: 2, isViewer: true },
  { id: "tom", name: "Tom Becker", score: 39875, movement: 0 },
  { id: "mei", name: "Mei Tanaka", score: 31020, movement: -2 },
]);
const addHost = () => hosts.value.push({ id: `h${hosts.value.length}`, name: HOSTILE, score: 12000, movement: 0 });

const revenue: Widgets.RevenueRange[] = [
  { value: "7", label: "7 days", amount: 1284, previousAmount: 1190, series: [162, 171, 158, 190, 204, 187, 212] },
  { value: "30", label: "30 days", amount: 5236, previousAmount: 4610, series: [140, 152, 149, 161, 158, 170, 166, 181, 175, 169, 184, 190, 178, 186, 199, 162, 171, 158, 190, 204, 187, 212] },
  { value: "90", label: "90 days", amount: 13870, previousAmount: 14420, series: [1210, 1180, 1250, 1140, 1090, 1020, 980, 1040, 1010, 1120, 1190, 1284] },
];
const period = ref("30");

const events = ref<Widgets.ActivityEvent[]>([
  { id: "a1", actor: "Priya Nair", action: "scheduled", target: "Episode 48 for Thursday 07:00", at: "2026-11-27T09:52:00Z" },
  { id: "a2", actor: "Mei Tanaka", action: "approved the final cut of", target: "Episode 48", at: "2026-11-27T09:48:00Z" },
  { id: "a3", actor: "Jonas Lindqvist", action: "left 4 comments on the show notes for", target: "Episode 48", at: "2026-11-27T08:15:00Z" },
  { id: "a4", actor: "Amara Okafor", action: "uploaded the raw recording for", target: "Episode 49", at: "2026-11-26T17:31:00Z" },
  { id: "a5", actor: "Tom Becker", action: "invited", target: "Rafael Souza as a guest", at: "2026-11-26T10:04:00Z" },
  { id: "a6", actor: "Priya Nair", action: "published", target: "Episode 47", at: "2026-11-24T07:00:00Z" },
]);
const addEvent = () =>
  events.value.push({ id: `e${events.value.length}`, actor: "Tom Becker", action: "renamed", target: HOSTILE, at: "2026-11-28T08:00:00Z" });

const listens = ref(41800);
const goals = computed<Widgets.GoalRing[]>(() => [
  { id: "listens", label: "Listens this month", value: listens.value, target: 50000 },
  { id: "episodes", label: "Episodes published", value: 3, target: 4, unit: "episodes" },
  { id: "guests", label: "Guests booked", value: 5, target: 5, unit: "guests" },
]);

/** Repeatable figures: weekday shape, slow growth, a spike on each release day. */
function listensOn(day: number): number {
  const weekday = day % 7;
  const base = 180 + day * 2 + ((day * 37) % 90);
  if (weekday === 3) return base + 260;
  return weekday >= 5 ? Math.round(base / 3) : base;
}
const heatDays = ref(89);
const dailyListens = computed<Widgets.HeatmapDay[]>(() =>
  Array.from({ length: heatDays.value }, (_, day) => ({
    date: new Date(HEATMAP_START + day * MS_PER_DAY).toISOString().slice(0, 10),
    value: day % 23 === 13 ? 0 : listensOn(day),
  })),
);

const messages = ref<Widgets.ChatMessage[]>([
  { id: "m1", role: "user", text: "Which episode brought in the most new listeners this month?", time: "10:02" },
  { id: "m2", role: "assistant", text: "Episode 47, Small teams, loud rooms. It brought in 2,140 first-time listeners, about a third of the month's total, and most of them arrived in the two days after release.", time: "10:02" },
]);
const draft = ref<string | null>(null);
const promptId = useId();
const promptText = ref("");
const trimmed = computed(() => promptText.value.trim());
let writer: ReturnType<typeof setInterval> | undefined;

function reply() {
  const words = CANNED_REPLY.split(" ");
  let written = 0;
  draft.value = "";
  clearInterval(writer);
  writer = setInterval(() => {
    written += 1;
    if (written <= words.length) {
      draft.value = words.slice(0, written).join(" ");
      return;
    }
    clearInterval(writer);
    draft.value = null;
    messages.value.push({ id: `a${messages.value.length}`, role: "assistant", text: CANNED_REPLY });
  }, WORD_MS);
}
function send() {
  if (!trimmed.value) return;
  messages.value.push({ id: `u${messages.value.length}`, role: "user", text: trimmed.value });
  promptText.value = "";
  reply();
}
function onPromptKeyDown(event: KeyboardEvent) {
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  send();
}

onBeforeUnmount(() => {
  clearInterval(ticker);
  clearInterval(writer);
});
</script>

<template>
  <section>
    <h2>UptimeBars</h2>
    <UptimeBars title="Tideline status" :uptime-percent="99.82" period-text="over the last 30 days" :services="services" :heading-level="3" />
    <div><Button id="uptime-toggle" size="sm" variant="quiet" @click="serviceCount = serviceCount ? 0 : allServices.length">Toggle services ({{ serviceCount }})</Button></div>
  </section>
  <section>
    <h2>LiveCounter (v-model:is-paused: {{ isPaused }}, value: {{ listeners }})</h2>
    <LiveCounter v-model:is-paused="isPaused" title="Listening right now" :value="listeners" unit="people across all episodes" :format="count" :announce-every-ms="4000" :heading-level="3" />
    <h2>LiveCounter (uncontrolled, starts paused)</h2>
    <LiveCounter id="counter-free" title="Listening right now" :value="listeners" unit="people" default-is-paused />
  </section>
  <section>
    <h2>PlanUsage</h2>
    <PlanUsage title="This month on your plan" plan-name="Studio plan" :lines="planLines" :format="count" :heading-level="3">
      <template #action><Button href="javascript:alert(1)">Move to the Network plan</Button></template>
    </PlanUsage>
    <div><Button id="plan-toggle" size="sm" variant="quiet" @click="storageUsed = storageUsed > 40 ? 12 : 46.8">Storage used: {{ storageUsed }}</Button></div>
  </section>
  <section>
    <h2>NotificationStack (last event: {{ lastInboxEvent }})</h2>
    <NotificationStack title="Studio inbox" :items="notifications" :heading-level="3" @dismiss="dismiss" @mark-all-read="markAllRead" />
    <div><Button id="inbox-reset" size="sm" variant="quiet" @click="notifications = NOTIFICATIONS">Bring the notifications back</Button></div>
  </section>
  <section>
    <h2>Leaderboard</h2>
    <Leaderboard title="Hosts this season" :entries="hosts" score-unit="listens" :format-score="count" :heading-level="3" />
    <div><Button id="board-add" size="sm" variant="quiet" @click="addHost">Add a host</Button></div>
  </section>
  <section>
    <h2>RevenueCard (v-model: {{ period }})</h2>
    <RevenueCard v-model="period" title="Supporter revenue" :ranges="revenue" :format="money" :heading-level="3" />
    <h2>RevenueCard (uncontrolled)</h2>
    <RevenueCard id="revenue-free" title="Supporter revenue" :ranges="revenue" default-value="7" :format="money" />
  </section>
  <section>
    <h2>ActivityFeed</h2>
    <ActivityFeed title="Studio activity" :events="events" locale="en-GB" :heading-level="3" />
    <div><Button id="feed-add" size="sm" variant="quiet" @click="addEvent">Add an event</Button></div>
  </section>
  <section>
    <h2>GoalRings</h2>
    <GoalRings title="November goals" :goals="goals" :format="count" :heading-level="3" />
    <div><Button id="goals-toggle" size="sm" variant="quiet" @click="listens = listens > 0 ? 0 : 41800">Listens: {{ listens }}</Button></div>
  </section>
  <section>
    <h2>Heatmap</h2>
    <Heatmap title="Daily listens" :days="dailyListens" unit="listens" :format="count" locale="en-GB" :heading-level="3" />
    <div><Button id="heat-toggle" size="sm" variant="quiet" @click="heatDays = heatDays === 89 ? 28 : 89">Days: {{ heatDays }}</Button></div>
  </section>
  <section>
    <h2>ChatThread (messages: {{ messages.length }})</h2>
    <ChatThread title="Ask about your show" :messages="messages" :is-assistant-writing="draft !== null" :draft-text="draft ?? ''" assistant-name="Tideline assistant" :heading-level="3">
      <template #composer>
        <div class="pz-prompt">
          <label class="pz-sr" :for="promptId">Message the assistant</label>
          <textarea :id="promptId" v-model="promptText" rows="1" placeholder="Try: draft show notes for episode 48" @keydown="onPromptKeyDown" />
          <Button variant="spark" :disabled="!trimmed" @click="send">Send</Button>
        </div>
      </template>
    </ChatThread>
  </section>
</template>
