"use client";

import { useState } from "react";
import type { CSSProperties } from "react";

import {
  BarChart,
  Button,
  CodeBlock,
  CompareSlider,
  DataTable,
  DonutChart,
  KeyValueList,
  MediaCard,
  Sparkline,
  StatCard,
  Tag,
  Timeline,
  TreeView,
} from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import {
  DAILY_LISTENS,
  EMBED_SNIPPET,
  EPISODE_COLUMNS,
  EPISODE_DETAILS,
  EPISODE_HISTORY,
  EPISODES,
  formatCount,
  INITIAL_TOPICS,
  LISTENING_APPS,
  MASTERED_LEVELS,
  RAW_LEVELS,
  WEEKLY_LISTENS,
} from "./display-data";

import "./display.css";

function Waveform({ levels, tone }: { levels: ReadonlyArray<number>; tone: "raw" | "mastered" }) {
  return (
    <div className="pzd-display-wave" data-tone={tone}>
      {levels.map((level, index) => (
        <span
          key={index}
          className="pzd-display-wave__bar"
          data-tone={tone}
          style={{ "--pzd-level": level } as CSSProperties}
        />
      ))}
    </div>
  );
}

function TopicTags() {
  const [topics, setTopics] = useState(INITIAL_TOPICS);

  return (
    <>
      <ul className="pzd-display-tags" aria-label="Topics on episode 48">
        {topics.map((topic, index) => (
          <li key={topic}>
            <Tag
              label={topic}
              hasDot={index === 0}
              onRemove={() => setTopics((current) => current.filter((item) => item !== topic))}
            />
          </li>
        ))}
        <li>
          <Tag label="Season 3" />
        </li>
      </ul>
      <Button variant="quiet" size="sm" disabled={topics.length === INITIAL_TOPICS.length} onClick={() => setTopics(INITIAL_TOPICS)}>
        Put topics back
      </Button>
      <p className="pz-sr" aria-live="polite">
        {topics.length} topics on this episode.
      </p>
    </>
  );
}

function EpisodeCards() {
  const [isSaved, setIsSaved] = useState(false);

  return (
    <div className="pzd-display-cards">
      <MediaCard
        media={<span className="pzd-display-cover">48</span>}
        title="Pricing a show nobody asked for"
        href="#episode-48"
        description="Amara Okafor on charging for a podcast before it has an audience, and the three numbers she watched instead of downloads."
        meta="41 minutes, out 19 November"
        action={
          <Button variant="quiet" size="sm" aria-pressed={isSaved} onClick={() => setIsSaved((current) => !current)}>
            {isSaved ? "Saved" : "Save for later"}
          </Button>
        }
      />
      <MediaCard
        media={<span className="pzd-display-cover">47</span>}
        title="What a two-person edit really costs"
        href="#episode-47"
        description="Jonas Lindqvist adds up the hours behind one finished episode."
        meta="36 minutes, out 12 November"
      />
    </div>
  );
}

const STUDIO_FILES = [
  {
    id: "season-3",
    label: "Season 3",
    meta: "3 folders",
    children: [
      {
        id: "ep-48",
        label: "ep-48-small-teams",
        meta: "41 min",
        children: [
          { id: "ep-48-raw", label: "raw-tracks.wav", meta: "248 MB" },
          { id: "ep-48-master", label: "master-48.mp3", meta: "58 MB" },
          { id: "ep-48-notes", label: "show-notes.md", meta: "4 KB" },
        ],
      },
      {
        id: "ep-47",
        label: "ep-47-two-person-edit",
        meta: "36 min",
        children: [
          { id: "ep-47-master", label: "master-47.mp3", meta: "51 MB" },
        ],
      },
    ],
  },
  { id: "brand-kit", label: "cover-art.svg", meta: "18 KB" },
];

/** Showcase blocks for the display group: tables, charts, cards and record details. */
export function DisplayDemo() {
  return (
    <>
      <DemoBlock title="DataTable" note="Sort by any column. On a narrow screen the table scrolls inside its own frame." isWide>
        <DataTable
          caption="Recent episodes of The Long Edit"
          columns={EPISODE_COLUMNS}
          rows={EPISODES}
          getRowId={(episode) => episode.id}
          defaultSort={{ columnId: "listens", direction: "descending" }}
        />
      </DemoBlock>

      <DemoBlock title="BarChart" note="A week of listens. Today is still counting, so its bar is marked.">
        <BarChart
          label="Listens this week"
          data={WEEKLY_LISTENS}
          format={formatCount}
          categoryHeader="Day"
          valueHeader="Listens"
          currentLabel="today, so far"
        />
      </DemoBlock>

      <DemoBlock title="DonutChart" note="Where people listened this month. Every slice has its number beside it.">
        <DonutChart label="Listens by app, November" segments={LISTENING_APPS} totalLabel="listens" format={formatCount} />
      </DemoBlock>

      <DemoBlock title="StatCard" note="One number and how it moved. The arrow and the words say the direction.">
        <div className="pzd-display-stats">
          <StatCard label="Listens this week" value="14,720" change={{ direction: "up", amount: "12%", comparison: "on last week" }}>
            <Sparkline label="Daily listens, last 14 days" values={DAILY_LISTENS} format={formatCount} />
          </StatCard>
          <div className="pzd-display-stack">
            <StatCard label="Average time listened" value="27 min" change={{ direction: "down", amount: "2 min", comparison: "on last week" }} />
            <StatCard label="Paying subscribers" value="318" change={{ direction: "flat", amount: "0", comparison: "since last week" }} />
          </div>
        </div>
      </DemoBlock>

      <DemoBlock title="MediaCard" note="The whole card opens the episode. Saving it is a separate button on top.">
        <EpisodeCards />
      </DemoBlock>

      <DemoBlock title="Tag" note="Topics on an episode. Each can be removed with its own button.">
        <TopicTags />
      </DemoBlock>

      <DemoBlock title="CompareSlider" note="Drag the divider, or focus it and use the arrow keys, to compare the two masters.">
        <CompareSlider
          label="Compare the raw recording with the mastered version"
          before={<Waveform levels={RAW_LEVELS} tone="raw" />}
          after={<Waveform levels={MASTERED_LEVELS} tone="mastered" />}
          beforeLabel="Raw"
          afterLabel="Mastered"
          defaultValue={45}
        />
      </DemoBlock>

      <DemoBlock title="Timeline" note="What has happened to episode 48, newest first.">
        <Timeline label="Episode 48 history" items={EPISODE_HISTORY} currentLabel="Now" />
      </DemoBlock>

      <DemoBlock title="KeyValueList" note="Record details. Labels sit beside values when there is room and above them when there is not.">
        <KeyValueList label="Episode 48 details" items={EPISODE_DETAILS} emptyValue="No sponsor yet" />
      </DemoBlock>

      <DemoBlock title="TreeView" note="Hierarchical tree with full arrow-key navigation (Up, Down, Left, Right, Home, End).">
        <TreeView
          label="Studio files"
          nodes={STUDIO_FILES}
          defaultExpandedIds={["season-3", "ep-48"]}
          defaultSelectedId="ep-48-master"
        />
      </DemoBlock>

      <DemoBlock title="CodeBlock" note="The embed code for an episode. Long lines scroll inside the block.">
        <CodeBlock code={EMBED_SNIPPET} filename="embed.html" copyLabel="Copy code" />
      </DemoBlock>
    </>
  );
}
