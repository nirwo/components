import type {
  ActivityEvent,
  ChatMessage,
  GoalRing,
  HeatmapDay,
  LeaderboardEntry,
  PlanUsageLine,
  RevenueRange,
  StackNotification,
  UptimeDayState,
  UptimeService,
} from "@prism/react";

const HISTORY_DAYS = 30;
const MS_PER_DAY = 86_400_000;
const HEATMAP_START = Date.UTC(2026, 7, 31);
const HEATMAP_DAYS = 89;
const DAYS_IN_WEEK = 7;
const ISO_DATE_LENGTH = 10;

function history(incidents: Record<number, UptimeDayState>): UptimeDayState[] {
  return Array.from({ length: HISTORY_DAYS }, (_, day) => incidents[day] ?? "ok");
}

export const SERVICES: UptimeService[] = [
  { id: "player", name: "Episode player", days: history({}) },
  { id: "uploads", name: "Audio uploads", days: history({ 11: "degraded", 12: "down", 13: "degraded" }) },
  { id: "feeds", name: "Podcast feeds", days: history({ 24: "degraded" }) },
  { id: "transcripts", name: "Transcripts", days: history({ 4: "down", 19: "degraded", 20: "degraded" }) },
];

export const PLAN_LINES: PlanUsageLine[] = [
  { id: "storage", label: "Audio storage", used: 46.8, limit: 50, unit: "GB" },
  { id: "episodes", label: "Episodes published this month", used: 6, limit: 12 },
  { id: "transcripts", label: "Transcript minutes", used: 568, limit: 600 },
  { id: "seats", label: "Team seats", used: 3, limit: 5 },
];

export const NOTIFICATIONS: StackNotification[] = [
  { id: "n1", title: "Mei Tanaka approved her episode", body: "Episode 48 is cleared to publish on Thursday.", time: "12 minutes ago", dateTime: "2026-11-27T09:48:00Z", isUnread: true },
  { id: "n2", title: "Audio storage is 94% full", body: "Remove old raw recordings or move to a larger plan.", time: "1 hour ago", dateTime: "2026-11-27T09:00:00Z", isUnread: true },
  { id: "n3", title: "Transcript ready for episode 47", time: "Yesterday at 16:20", dateTime: "2026-11-26T16:20:00Z", isUnread: false },
  { id: "n4", title: "Rafael Souza accepted your guest invitation", body: "He suggested recording on 3 December.", time: "Tuesday at 11:05", dateTime: "2026-11-24T11:05:00Z", isUnread: false },
];

export const HOSTS: LeaderboardEntry[] = [
  { id: "amara", name: "Amara Okafor", score: 61200, movement: 1 },
  { id: "jonas", name: "Jonas Lindqvist", score: 58940, movement: -1 },
  { id: "priya", name: "Priya Nair", score: 44310, movement: 2, isViewer: true },
  { id: "tom", name: "Tom Becker", score: 39875, movement: 0 },
  { id: "mei", name: "Mei Tanaka", score: 31020, movement: -2 },
];

export const REVENUE: RevenueRange[] = [
  { value: "7", label: "7 days", amount: 1284, previousAmount: 1190, series: [162, 171, 158, 190, 204, 187, 212] },
  {
    value: "30",
    label: "30 days",
    amount: 5236,
    previousAmount: 4610,
    series: [140, 152, 149, 161, 158, 170, 166, 181, 175, 169, 184, 190, 178, 186, 199, 162, 171, 158, 190, 204, 187, 212],
  },
  {
    value: "90",
    label: "90 days",
    amount: 13870,
    previousAmount: 14420,
    series: [1210, 1180, 1250, 1140, 1090, 1020, 980, 1040, 1010, 1120, 1190, 1284],
  },
];

export const EVENTS: ActivityEvent[] = [
  { id: "a1", actor: "Priya Nair", action: "scheduled", target: "Episode 48 for Thursday 07:00", at: "2026-11-27T09:52:00Z" },
  { id: "a2", actor: "Mei Tanaka", action: "approved the final cut of", target: "Episode 48", at: "2026-11-27T09:48:00Z" },
  { id: "a3", actor: "Jonas Lindqvist", action: "left 4 comments on the show notes for", target: "Episode 48", at: "2026-11-27T08:15:00Z" },
  { id: "a4", actor: "Amara Okafor", action: "uploaded the raw recording for", target: "Episode 49", at: "2026-11-26T17:31:00Z" },
  { id: "a5", actor: "Tom Becker", action: "invited", target: "Rafael Souza as a guest", at: "2026-11-26T10:04:00Z" },
  { id: "a6", actor: "Priya Nair", action: "published", target: "Episode 47", at: "2026-11-24T07:00:00Z" },
];

export const GOALS: GoalRing[] = [
  { id: "listens", label: "Listens this month", value: 41800, target: 50000 },
  { id: "episodes", label: "Episodes published", value: 3, target: 4, unit: "episodes" },
  { id: "guests", label: "Guests booked", value: 5, target: 5, unit: "guests" },
];

/** Repeatable figures: weekday shape, slow growth, a spike on each release day. */
function listensOn(day: number): number {
  const weekday = day % DAYS_IN_WEEK;
  const isRelease = weekday === 3;
  const isWeekend = weekday >= 5;
  const base = 180 + day * 2 + ((day * 37) % 90);
  if (isRelease) return base + 260;
  return isWeekend ? Math.round(base / 3) : base;
}

export const DAILY_LISTENS: HeatmapDay[] = Array.from({ length: HEATMAP_DAYS }, (_, day) => ({
  date: new Date(HEATMAP_START + day * MS_PER_DAY).toISOString().slice(0, ISO_DATE_LENGTH),
  value: day % 23 === 13 ? 0 : listensOn(day),
}));

export const OPENING_MESSAGES: ChatMessage[] = [
  { id: "m1", role: "user", text: "Which episode brought in the most new listeners this month?", time: "10:02" },
  {
    id: "m2",
    role: "assistant",
    text: "Episode 47, Small teams, loud rooms. It brought in 2,140 first-time listeners, about a third of the month's total, and most of them arrived in the two days after release.",
    time: "10:02",
  },
];

export const CANNED_REPLY =
  "Here is a first pass: three chapters at 00:00, 12:40 and 31:15, a two-sentence summary, and links for everything the guest mentioned. Tell me which part to tighten.";
