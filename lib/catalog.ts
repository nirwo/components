export const categories = [
  {
    id: "ai",
    label: "AI & Developer",
    blurb: "Budgets, lanes, and the machines that serve them.",
  },
  {
    id: "analytics",
    label: "Analytics",
    blurb: "Quiet numbers for revenue, reach, and retention.",
  },
  {
    id: "charts",
    label: "Charts & Progress",
    blurb: "Gauges, rings, and time made visible.",
  },
  {
    id: "controls",
    label: "Interactive Controls",
    blurb: "Knobs, ranges, and choices you can feel.",
  },
  {
    id: "states",
    label: "Notifications & States",
    blurb: "Toasts, empties, and the moments between.",
  },
  {
    id: "social",
    label: "Social & Activity",
    blurb: "People, streaks, and the record of a team.",
  },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export const catalog = [
  {
    slug: "token-budget",
    name: "Token budget",
    category: "ai",
    description: "Prompt, completion, and system tokens against a daily ceiling.",
    file: "components/ai/TokenBudget.tsx",
  },
  {
    slug: "endpoint-pulse",
    name: "Endpoint pulse",
    category: "ai",
    description: "Health, latency, and a short uptime trace for each lane.",
    file: "components/ai/EndpointPulse.tsx",
  },
  {
    slug: "log-ribbon",
    name: "Log ribbon",
    category: "ai",
    description: "A live, pausable stream of structured service lines.",
    file: "components/ai/LogRibbon.tsx",
  },
  {
    slug: "shell-pane",
    name: "Shell pane",
    category: "ai",
    description: "A small session that answers a few local commands.",
    file: "components/ai/ShellPane.tsx",
  },
  {
    slug: "release-track",
    name: "Release track",
    category: "ai",
    description: "Compile, verify, seal, and publish, with one step in motion.",
    file: "components/ai/ReleaseTrack.tsx",
  },
  {
    slug: "prompt-bench",
    name: "Prompt bench",
    category: "ai",
    description: "Draft a prompt, pick a model, and preview a local sample reply.",
    file: "components/ai/PromptBench.tsx",
  },
  {
    slug: "throttle-dial",
    name: "Throttle dial",
    category: "ai",
    description: "Requests spent inside the current rate window.",
    file: "components/ai/ThrottleDial.tsx",
  },
  {
    slug: "latency-spread",
    name: "Latency spread",
    category: "ai",
    description: "p50, p95, and p99 against a promise line.",
    file: "components/ai/LatencySpread.tsx",
  },
  {
    slug: "revenue-spark",
    name: "Revenue spark",
    category: "analytics",
    description: "A headline total, a delta, and twelve weeks in one stroke.",
    file: "components/analytics/RevenueSpark.tsx",
  },
  {
    slug: "visitor-pulse",
    name: "Visitor pulse",
    category: "analytics",
    description: "Who is here now, and the place that just arrived.",
    file: "components/analytics/VisitorPulse.tsx",
  },
  {
    slug: "funnel-steps",
    name: "Funnel steps",
    category: "analytics",
    description: "How a cohort thins from visit to payment.",
    file: "components/analytics/FunnelSteps.tsx",
  },
  {
    slug: "goal-rings",
    name: "Goal rings",
    category: "analytics",
    description: "Three targets nested in a single dial.",
    file: "components/analytics/GoalRings.tsx",
  },
  {
    slug: "retention-grid",
    name: "Retention grid",
    category: "analytics",
    description: "Weekly cohorts and how many came back.",
    file: "components/analytics/RetentionGrid.tsx",
  },
  {
    slug: "source-split",
    name: "Source split",
    category: "analytics",
    description: "Search, typed, shared, and mail, in one bar.",
    file: "components/analytics/SourceSplit.tsx",
  },
  {
    slug: "page-rank",
    name: "Page rank",
    category: "analytics",
    description: "The paths people actually open.",
    file: "components/analytics/PageRank.tsx",
  },
  {
    slug: "nps-arc",
    name: "NPS arc",
    category: "analytics",
    description: "A loyalty score with the mix underneath.",
    file: "components/analytics/NpsArc.tsx",
  },
  {
    slug: "usage-stack",
    name: "Usage stack",
    category: "charts",
    description: "Storage, seats, and webhooks against their caps.",
    file: "components/charts/UsageStack.tsx",
  },
  {
    slug: "petal-chart",
    name: "Petal chart",
    category: "charts",
    description: "Six shares arranged as a bloom, with a legend.",
    file: "components/charts/PetalChart.tsx",
  },
  {
    slug: "liquid-gauge",
    name: "Liquid gauge",
    category: "charts",
    description: "A filling well for a single percentage.",
    file: "components/charts/LiquidGauge.tsx",
  },
  {
    slug: "countdown-block",
    name: "Countdown block",
    category: "charts",
    description: "Days, hours, minutes, and seconds to a window.",
    file: "components/charts/CountdownBlock.tsx",
  },
  {
    slug: "day-ring",
    name: "Day ring",
    category: "charts",
    description: "A focus span drawn around the clock.",
    file: "components/charts/DayRing.tsx",
  },
  {
    slug: "cell-battery",
    name: "Cell battery",
    category: "charts",
    description: "Charge as a row of cells.",
    file: "components/charts/CellBattery.tsx",
  },
  {
    slug: "milestone-rail",
    name: "Milestone rail",
    category: "charts",
    description: "A project told as four dated marks.",
    file: "components/charts/MilestoneRail.tsx",
  },
  {
    slug: "tick-gauge",
    name: "Tick gauge",
    category: "charts",
    description: "A needle on a ticked semicircle.",
    file: "components/charts/TickGauge.tsx",
  },
  {
    slug: "field-sliders",
    name: "Field sliders",
    category: "controls",
    description: "Two labeled ranges with live values.",
    file: "components/controls/FieldSliders.tsx",
  },
  {
    slug: "rotation-dial",
    name: "Rotation dial",
    category: "controls",
    description: "Drag or use the arrow keys to set an angle.",
    file: "components/controls/RotationDial.tsx",
  },
  {
    slug: "ratio-frame",
    name: "Ratio frame",
    category: "controls",
    description: "Pick a frame and watch the stage reshape.",
    file: "components/controls/RatioFrame.tsx",
  },
  {
    slug: "pill-switch",
    name: "Pill switch",
    category: "controls",
    description: "Independent on and off switches.",
    file: "components/controls/PillSwitch.tsx",
  },
  {
    slug: "dual-range",
    name: "Dual range",
    category: "controls",
    description: "A low and a high thumb on one track.",
    file: "components/controls/DualRange.tsx",
  },
  {
    slug: "climate-knob",
    name: "Climate knob",
    category: "controls",
    description: "A room setpoint with heat, cool, and off.",
    file: "components/controls/ClimateKnob.tsx",
  },
  {
    slug: "segmented-bar",
    name: "Segmented bar",
    category: "controls",
    description: "One choice among day, week, month, and year.",
    file: "components/controls/SegmentedBar.tsx",
  },
  {
    slug: "swatch-picker",
    name: "Swatch picker",
    category: "controls",
    description: "A short palette plus a custom color.",
    file: "components/controls/SwatchPicker.tsx",
  },
  {
    slug: "notice-stack",
    name: "Notice stack",
    category: "states",
    description: "Dismissible notes that stack and restore.",
    file: "components/states/NoticeStack.tsx",
  },
  {
    slug: "status-toast",
    name: "Status toast",
    category: "states",
    description: "A single message with a timed progress bar.",
    file: "components/states/StatusToast.tsx",
  },
  {
    slug: "promo-banner",
    name: "Promo banner",
    category: "states",
    description: "A short offer with a claim action.",
    file: "components/states/PromoBanner.tsx",
  },
  {
    slug: "upload-queue",
    name: "Upload queue",
    category: "states",
    description: "Files moving, finished, or waiting for a retry.",
    file: "components/states/UploadQueue.tsx",
  },
  {
    slug: "payment-seal",
    name: "Payment seal",
    category: "states",
    description: "A receipt with a drawn confirmation.",
    file: "components/states/PaymentSeal.tsx",
  },
  {
    slug: "retry-panel",
    name: "Retry panel",
    category: "states",
    description: "An error that can be tried again.",
    file: "components/states/RetryPanel.tsx",
  },
  {
    slug: "empty-inbox",
    name: "Empty inbox",
    category: "states",
    description: "A quiet inbox with room to write.",
    file: "components/states/EmptyInbox.tsx",
  },
  {
    slug: "delete-dialog",
    name: "Delete dialog",
    category: "states",
    description: "Confirm a removal, then undo it.",
    file: "components/states/DeleteDialog.tsx",
  },
  {
    slug: "rank-board",
    name: "Rank board",
    category: "social",
    description: "A short ladder with your row marked.",
    file: "components/social/RankBoard.tsx",
  },
  {
    slug: "request-list",
    name: "Request list",
    category: "social",
    description: "Accept or decline people waiting to join.",
    file: "components/social/RequestList.tsx",
  },
  {
    slug: "profile-plaque",
    name: "Profile plaque",
    category: "social",
    description: "A person, three counts, and a follow control.",
    file: "components/social/ProfilePlaque.tsx",
  },
  {
    slug: "points-rail",
    name: "Points rail",
    category: "social",
    description: "Progress toward the next reward.",
    file: "components/social/PointsRail.tsx",
  },
  {
    slug: "activity-feed",
    name: "Activity feed",
    category: "social",
    description: "Recent team events on a vertical line.",
    file: "components/social/ActivityFeed.tsx",
  },
  {
    slug: "streak-calendar",
    name: "Streak calendar",
    category: "social",
    description: "Two weeks of showing up.",
    file: "components/social/StreakCalendar.tsx",
  },
  {
    slug: "presence-row",
    name: "Presence row",
    category: "social",
    description: "Who is online, away, or offline.",
    file: "components/social/PresenceRow.tsx",
  },
  {
    slug: "reaction-strip",
    name: "Reaction strip",
    category: "social",
    description: "Lightweight responses with counts.",
    file: "components/social/ReactionStrip.tsx",
  },
] as const;

export type CatalogEntry = (typeof catalog)[number];
export type CatalogSlug = CatalogEntry["slug"];

export function isCategory(value: string | null): value is CategoryId {
  return categories.some((item) => item.id === value);
}

export function categoryById(id: CategoryId) {
  const found = categories.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown category ${id}`);
  }
  return found;
}

export function getEntry(slug: string) {
  return catalog.find((item) => item.slug === slug);
}
