"use client";

import {
  ActivityFeed,
  Button,
  GoalRings,
  Heatmap,
  KanbanBoard,
  Leaderboard,
  PlanUsage,
  RevenueCard,
  UptimeBars,
} from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import { DAILY_LISTENS, EVENTS, GOALS, HOSTS, PLAN_LINES, REVENUE, SERVICES } from "./widgets-data";
import { AssistantDemo, InboxDemo, LiveListenersDemo } from "./widgets-live";

import "./widgets.css";

const thousands = new Intl.NumberFormat("en-US");
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const count = (value: number) => thousands.format(value);

const PRODUCTION_BOARD = [
  {
    id: "edit",
    title: "In edit",
    cards: [
      { id: "ep-49", title: "Level guest track for Ep 49", tag: "Audio", tone: "primary" as const, assignee: "Jonas" },
      { id: "ep-50", title: "Trim silence & chapter marks", tag: "Notes", tone: "neutral" as const, assignee: "Nadia" },
    ],
  },
  {
    id: "review",
    title: "In review",
    cards: [
      { id: "ep-48", title: "Approve sponsor read for Ep 48", tag: "Urgent", tone: "warn" as const, assignee: "Amara" },
    ],
  },
  {
    id: "ready",
    title: "Scheduled",
    cards: [
      { id: "ep-47", title: "Publish Ep 47 to RSS & web", tag: "Live", tone: "ok" as const, assignee: "Amara" },
    ],
  },
];

/** Showcase blocks for the widgets group, filled with Tideline studio data. */
export function WidgetsDemo() {
  return (
    <>
      <DemoBlock title="UptimeBars" note="Overall uptime, then a bar per day for each service. Shorter and hatched bars are the bad days.">
        <UptimeBars
          title="Tideline status"
          uptimePercent={99.82}
          periodText="over the last 30 days"
          services={SERVICES}
          headingLevel={4}
        />
      </DemoBlock>

      <DemoBlock title="LiveCounter" note="A number that keeps moving. Pause it to read it; screen readers hear it every ten seconds at most.">
        <LiveListenersDemo />
      </DemoBlock>

      <DemoBlock title="PlanUsage" note="Each limit on the plan, with the ones that are running out named in the summary.">
        <PlanUsage
          title="This month on your plan"
          planName="Studio plan"
          lines={PLAN_LINES}
          format={count}
          action={<Button>Move to the Network plan</Button>}
          headingLevel={4}
        />
      </DemoBlock>

      <DemoBlock title="NotificationStack" note="Unread items are bold with a filled marker. Dismiss one, or mark them all read.">
        <InboxDemo />
      </DemoBlock>

      <DemoBlock title="Leaderboard" note="A ranked list. The triangle and number show places moved, and your own row is highlighted.">
        <Leaderboard title="Hosts this season" entries={HOSTS} scoreUnit="listens" formatScore={count} headingLevel={4} />
      </DemoBlock>

      <DemoBlock title="RevenueCard" note="Switch the period and the amount, the comparison and the chart all follow.">
        <RevenueCard
          title="Supporter revenue"
          ranges={REVENUE}
          defaultValue="30"
          format={(amount) => dollars.format(amount)}
          headingLevel={4}
        />
      </DemoBlock>

      <DemoBlock title="ActivityFeed" note="Who did what, newest first, under a heading for each day.">
        <ActivityFeed title="Studio activity" events={EVENTS} locale="en-GB" headingLevel={4} />
      </DemoBlock>

      <DemoBlock title="GoalRings" note="Up to three goals. The outer ring is the first in the list, and each key matches its ring's size.">
        <GoalRings title="November goals" goals={GOALS} format={count} headingLevel={4} />
      </DemoBlock>

      <DemoBlock title="Heatmap" note="One square per day, weeks as columns. Hover a square for its figure.">
        <Heatmap title="Daily listens" days={DAILY_LISTENS} unit="listens" format={count} locale="en-GB" headingLevel={4} />
      </DemoBlock>

      <DemoBlock title="KanbanBoard" note="Move cards across columns with the arrow buttons. Screen readers announce each move." isWide>
        <KanbanBoard label="Episode production board" columns={PRODUCTION_BOARD} />
      </DemoBlock>

      <DemoBlock title="ChatThread" note="Your messages sit on the right, the assistant's on the left. Send one to see the writing state." isWide>
        <AssistantDemo />
      </DemoBlock>
    </>
  );
}
