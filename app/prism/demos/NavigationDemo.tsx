"use client";

import { useState } from "react";

import { Accordion, Breadcrumbs, Button, Menu, Pagination, Sidebar, SiteNav, Stepper, Tabs, Tooltip } from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import "./navigation.css";

const EPISODE_TABS = [
  {
    id: "notes",
    label: "Show notes",
    content: "Amara explains how a four-person studio ships a weekly show without anyone working weekends.",
  },
  {
    id: "guests",
    label: "Guests",
    content: (
      <ul className="pzd-nav-list">
        <li>Amara Okafor, producer</li>
        <li>Jonas Lindqvist, sound engineer</li>
      </ul>
    ),
  },
  { id: "transcript", label: "Transcript", content: "The transcript is ready. 6,412 words, 41 minutes of audio." },
  { id: "clips", label: "Clips", content: "Clips unlock on the Studio plan.", isDisabled: true },
];

const PLAN_QUESTIONS = [
  {
    id: "hours",
    title: "How many hours can I upload each month?",
    content: "Starter includes 10 hours. Studio includes 40, and unused hours roll over for one month.",
    isDefaultOpen: true,
  },
  {
    id: "guests",
    title: "Do guests need their own account?",
    content: "No. Send a guest link and they join the recording from their browser.",
  },
  {
    id: "cancel",
    title: "What happens to my episodes if I cancel?",
    content: "Published episodes stay online for 90 days, and you can export everything at any time.",
  },
];

const EPISODE_TRAIL = [
  { label: "Shows", href: "#shows" },
  { label: "Low Tide Talks", href: "#low-tide-talks" },
  { label: "Season 3", href: "#season-3" },
  { label: "Episode 48: Small teams" },
];

const SITE_LINKS = [
  { label: "Episodes", href: "#episodes", isCurrent: true },
  { label: "Guests", href: "#guests" },
  { label: "Listeners", href: "#listeners" },
  { label: "Plans", href: "#plans" },
];

const PUBLISH_STEPS = [
  { id: "record", label: "Record", description: "Two tracks" },
  { id: "edit", label: "Edit", description: "Cut and level" },
  { id: "notes", label: "Show notes", description: "Summary and links" },
  { id: "schedule", label: "Schedule", description: "Pick a release time" },
];

const EPISODE_ACTIONS = [
  { id: "rename", label: "Rename episode" },
  { id: "duplicate", label: "Duplicate as draft" },
  { id: "transcript", label: "Download transcript" },
  { id: "unpublish", label: "Unpublish", isDisabled: true },
  { id: "delete", label: "Delete episode", isDanger: true },
];

const EPISODE_PAGES = 24;
const EPISODES_PER_PAGE = 10;
const FIRST_OPEN_PAGE = 7;

function PaginationExample() {
  const [page, setPage] = useState(FIRST_OPEN_PAGE);
  const firstEpisode = (page - 1) * EPISODES_PER_PAGE + 1;

  return (
    <div className="pzd-nav-stack">
      <p className="pzd-nav-note" aria-live="polite">
        Showing episodes {firstEpisode} to {firstEpisode + EPISODES_PER_PAGE - 1} of {EPISODE_PAGES * EPISODES_PER_PAGE}.
      </p>
      <Pagination label="Episode pages" count={EPISODE_PAGES} value={page} onValueChange={setPage} />
    </div>
  );
}

function StepperExample() {
  const [stepIndex, setStepIndex] = useState(2);
  const lastIndex = PUBLISH_STEPS.length - 1;

  return (
    <div className="pzd-nav-stack">
      <Stepper label="Publish an episode" steps={PUBLISH_STEPS} value={PUBLISH_STEPS[stepIndex]?.id ?? ""} />
      <div className="pzd-nav-row">
        <Button variant="quiet" size="sm" disabled={stepIndex === 0} onClick={() => setStepIndex(stepIndex - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={stepIndex === lastIndex} onClick={() => setStepIndex(stepIndex + 1)}>
          Continue
        </Button>
      </div>
    </div>
  );
}

function MenuExample() {
  const [lastAction, setLastAction] = useState("");

  return (
    <div className="pzd-nav-stack">
      <Menu
        label="Episode actions"
        items={EPISODE_ACTIONS}
        onSelect={(id) => setLastAction(EPISODE_ACTIONS.find((action) => action.id === id)?.label ?? "")}
      />
      <p className="pzd-nav-note" aria-live="polite">
        {lastAction ? `You chose: ${lastAction}.` : "Nothing chosen yet."}
      </p>
    </div>
  );
}

function SidebarExample() {
  const [active, setActive] = useState("episodes");
  const sections = [
    {
      label: "Studio",
      items: [
        { id: "episodes", label: "Episodes", badge: 48, isCurrent: active === "episodes", onSelect: () => setActive("episodes") },
        { id: "guests", label: "Guests", badge: 12, isCurrent: active === "guests", onSelect: () => setActive("guests") },
        { id: "analytics", label: "Listeners", isCurrent: active === "analytics", onSelect: () => setActive("analytics") },
      ],
    },
    {
      label: "Settings",
      items: [
        { id: "feed", label: "RSS feed", isCurrent: active === "feed", onSelect: () => setActive("feed") },
        { id: "billing", label: "Plan & seats", isCurrent: active === "billing", onSelect: () => setActive("billing") },
      ],
    },
  ];
  return <Sidebar header="Tideline Studio" sections={sections} footer={<span className="pzd-nav-note">Studio plan · 4 seats</span>} />;
}

/** Showcase blocks for the navigation group. */
export function NavigationDemo() {
  return (
    <>
      <DemoBlock title="SiteNav" note="A site header that folds its links behind a menu button when space runs out." isWide>
        <SiteNav
          brand="Tideline"
          links={SITE_LINKS}
          actions={
            <>
              <Button variant="quiet">Sign in</Button>
              <Button>Start a show</Button>
            </>
          }
        />
      </DemoBlock>

      <DemoBlock title="Tabs" note="Switch between views of one episode. Arrow keys move between tabs.">
        <Tabs label="Episode 48" items={EPISODE_TABS} defaultValue="notes" />
      </DemoBlock>

      <DemoBlock title="Accordion" note="Answers that open in place, one at a time.">
        <Accordion items={PLAN_QUESTIONS} isSingleOpen />
      </DemoBlock>

      <DemoBlock title="Breadcrumbs" note="Shows where an episode sits and links back up.">
        <Breadcrumbs items={EPISODE_TRAIL} />
      </DemoBlock>

      <DemoBlock title="Pagination" note="Step through a long back catalogue or jump to a page.">
        <PaginationExample />
      </DemoBlock>

      <DemoBlock title="Stepper" note="Progress through publishing: what is done, where you are, what is left.">
        <StepperExample />
      </DemoBlock>

      <DemoBlock title="Menu" note="A short list of actions behind one button.">
        <MenuExample />
      </DemoBlock>

      <DemoBlock title="Sidebar" note="Collapsible app rail with grouped sections, counts, and a footer slot.">
        <SidebarExample />
      </DemoBlock>

      <DemoBlock title="Tooltip" note="A short description on hover or keyboard focus. Escape hides it.">
        <div className="pzd-nav-row">
          <Tooltip content="Listeners can hear this episode from Thursday 07:00.">
            <Button variant="quiet">Scheduled</Button>
          </Tooltip>
          <Tooltip content="Copies a private link that works for 7 days." side="bottom">
            <Button variant="quiet">Share preview</Button>
          </Tooltip>
        </div>
      </DemoBlock>
    </>
  );
}
