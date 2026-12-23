"use client";

import { useRef, useState } from "react";

import {
  Aurora,
  BeamBorder,
  Button,
  ConfettiBurst,
  FlipCard,
  HuePicker,
  Magnetic,
  PrismScope,
  Refraction,
  SchemeToggle,
  TiltCard,
} from "@prism/react";

import { DemoBlock } from "./DemoBlock";

import type { ConfettiBurstHandle, Scheme } from "@prism/react";

import "./motion-light.css";

const EXPORT_QUEUE = [
  { id: "ep48", title: "Ep. 48 · The Night Ferry", detail: "Mastering, 64% done", isLive: true },
  { id: "ep47", title: "Ep. 47 · Salt and Static", detail: "Queued, starts next", isLive: false },
] as const;

const EPISODE_STATS = [
  { label: "Listens in week one", value: "18,420" },
  { label: "Finished the episode", value: "71%" },
  { label: "Silence removed", value: "6 min 12 s" },
] as const;

const FORMATS = [
  { id: "audio", label: "Audio", detail: "WAV and MP3", tone: "sunken" },
  { id: "transcript", label: "Transcript", detail: "Searchable text", tone: "ink" },
  { id: "chapters", label: "Chapters", detail: "With titles", tone: "selected" },
  { id: "clips", label: "Clips", detail: "Six, ready to post", tone: "primary" },
  { id: "notes", label: "Show notes", detail: "Drafted for you", tone: "spark" },
] as const;

const SHOW_HUES = [
  { label: "Cobalt", hue: 265 },
  { label: "Rose", hue: 5 },
  { label: "Fern", hue: 150 },
  { label: "Lagoon", hue: 215 },
];

function AuroraDemo() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <Aurora className="pzp-light-hero" isPaused={isPaused}>
      <p className="pzp-light-eyebrow">Tideline 3</p>
      <h4 className="pzp-light-headline">Cut the silence. Keep the conversation.</h4>
      <p className="pzp-light-lede">
        Tideline finds the dead air, the false starts and the long breaths in a recording, and takes them out
        without touching the rhythm of the people talking.
      </p>
      <div className="pzp-light-row">
        <Button>Start editing free</Button>
        <Button variant="quiet" aria-pressed={isPaused} onClick={() => setIsPaused(!isPaused)}>
          Pause the light
        </Button>
      </div>
    </Aurora>
  );
}

function BeamBorderDemo() {
  const [isExporting, setIsExporting] = useState(true);

  return (
    <div className="pzp-light-stack">
      {EXPORT_QUEUE.map((episode) => (
        <BeamBorder key={episode.id} isActive={episode.isLive && isExporting}>
          <div className="pzp-light-export">
            <div>
              <p className="pzp-light-title">{episode.title}</p>
              <p className="pzp-light-meta">{episode.isLive && !isExporting ? "Export paused" : episode.detail}</p>
            </div>
            {episode.isLive ? (
              <Button size="sm" variant="quiet" onClick={() => setIsExporting(!isExporting)}>
                {isExporting ? "Pause export" : "Resume export"}
              </Button>
            ) : null}
          </div>
        </BeamBorder>
      ))}
      <BeamBorder className="pzp-light-pill" duration={4}>
        <span className="pzp-light-pill__text">Recording · Studio B · 00:42:17</span>
      </BeamBorder>
    </div>
  );
}

function MagneticDemo() {
  return (
    <div className="pzp-light-field">
      <Magnetic>
        <Button variant="spark">Publish episode</Button>
      </Magnetic>
      <Magnetic strength={0.5} radius={60}>
        <Button variant="quiet">Share a preview</Button>
      </Magnetic>
    </div>
  );
}

function TiltCardDemo() {
  return (
    <TiltCard className="pzp-light-card">
      <div className="pzp-light-episode">
        <div className="pzp-light-cover" aria-hidden="true">
          48
        </div>
        <p className="pzp-light-title">The Night Ferry</p>
        <p className="pzp-light-meta">Harbour Lines · 38 min · mastered at -16 LUFS</p>
        <Button size="sm">Play the preview</Button>
      </div>
    </TiltCard>
  );
}

function FlipCardDemo() {
  const front = (
    <>
      <p className="pzp-light-eyebrow">Episode 48</p>
      <p className="pzp-light-title">The Night Ferry</p>
      <p className="pzp-light-meta">
        A deckhand, a fog bank and the last crossing of the season. Recorded on board, cleaned up in Tideline.
      </p>
    </>
  );
  const back = (
    <dl className="pzp-light-stats">
      {EPISODE_STATS.map((stat) => (
        <div key={stat.label} className="pzp-light-stats__row">
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <FlipCard
      className="pzp-light-card"
      front={front}
      back={back}
      flipLabel="Show the numbers"
      returnLabel="Back to the episode"
    />
  );
}

function ConfettiBurstDemo() {
  const confetti = useRef<ConfettiBurstHandle>(null);
  const [publishCount, setPublishCount] = useState(0);

  const publish = () => {
    confetti.current?.burst();
    setPublishCount(publishCount + 1);
  };

  return (
    <div className="pzp-light-field" data-layout="column">
      <span className="pzp-light-anchor">
        <Button variant="spark" onClick={publish}>
          Publish episode 48
        </Button>
        <ConfettiBurst ref={confetti} />
      </span>
      <p className="pzp-light-meta" role="status">
        {publishCount > 0 ? "The Night Ferry is live in every podcast app." : "Ready when you are."}
      </p>
    </div>
  );
}

/** One panel with its own hue and scheme, so the two controls can be tried without changing the page. */
function ShowColourDemo() {
  const [hue, setHue] = useState(265);
  const [scheme, setScheme] = useState<Scheme>("light");

  return (
    <PrismScope hue={hue} scheme={scheme} className="pzp-light-show">
      <HuePicker label="Show colour" options={SHOW_HUES} value={hue} onValueChange={setHue} />
      <SchemeToggle scheme={scheme} onSchemeChange={setScheme} />
    </PrismScope>
  );
}

/** Every component of the "light" motion family, with Tideline content. */
export function MotionLightDemo() {
  return (
    <div className="pzp-demos">
      <DemoBlock title="Aurora" note="Slow light behind a hero. It stays dim enough to read on, and it can be paused." isWide>
        <AuroraDemo />
      </DemoBlock>
      <DemoBlock title="BeamBorder" note="A bead of spark circling the one thing that is live. It follows any corner radius.">
        <BeamBorderDemo />
      </DemoBlock>
      <DemoBlock title="Magnetic" note="Move a mouse near a button and it leans in, then springs back. Touch and keyboard see no change.">
        <MagneticDemo />
      </DemoBlock>
      <DemoBlock title="TiltCard" note="Tilts under the pointer with a glare on the surface. Tab to the button for the keyboard lift.">
        <TiltCardDemo />
      </DemoBlock>
      <DemoBlock title="FlipCard" note="Two faces and a real button. The hidden face is inert and the height never changes.">
        <FlipCardDemo />
      </DemoBlock>
      <DemoBlock title="ConfettiBurst" note="Fired from a ref when something is worth celebrating. Nothing appears under reduced motion." isWide>
        <ConfettiBurstDemo />
      </DemoBlock>
      <DemoBlock title="Refraction" note="One recording goes in, everything a show needs comes out. The light follows the pointer." isWide>
        <Refraction className="pzp-light-refraction" label="What one recording turns into" bands={FORMATS} />
      </DemoBlock>
      <DemoBlock title="HuePicker and SchemeToggle" note="The new colours open as a circle out of the swatch you choose. Light and dark open the same way." isWide>
        <ShowColourDemo />
      </DemoBlock>
    </div>
  );
}
