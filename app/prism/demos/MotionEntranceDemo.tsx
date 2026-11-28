"use client";

import { useState } from "react";

import {
  AnimatedList,
  Badge,
  Button,
  Odometer,
  Reveal,
  RotatingWords,
  Segmented,
  SplitText,
  Surface,
} from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import {
  BILLING_OPTIONS,
  DRAFTS,
  EPISODE_DROP_LISTENERS,
  QUEUE,
  RELEASE_NOTES,
  REVEAL_VARIANTS,
  SEAT_PRICE,
  SPLIT_OPTIONS,
  START_LISTENERS,
  USD,
} from "./motion-entrance-data";

import type { QueuedEpisode } from "./motion-entrance-data";

import "./motion-entrance.css";

function SplitTextDemo() {
  const [by, setBy] = useState<(typeof SPLIT_OPTIONS)[number]["value"]>("word");
  const [run, setRun] = useState(0);

  return (
    <div className="pzp-entrance-stack">
      <SplitText
        key={`${by}-${run}`}
        as="h4"
        by={by}
        text="Cut the silence. Keep the conversation."
        className="pzp-entrance-headline"
      />
      <div className="pzp-entrance-row">
        <Segmented label="Split the headline by" options={SPLIT_OPTIONS} value={by} onValueChange={setBy} />
        <Button variant="quiet" onClick={() => setRun(run + 1)}>
          Play again
        </Button>
      </div>
    </div>
  );
}

function RotatingWordsDemo() {
  return (
    <div className="pzp-entrance-stack">
      <p className="pzp-entrance-headline">
        Edit your podcast in{" "}
        <RotatingWords words={["minutes", "one take", "your browser"]} readAs="minutes, in one take, in your browser" />
      </p>
      <p className="pzp-copy">
        It holds still while you hover or focus the phrase. Press the phrase to pause it for good, and again to resume.
      </p>
    </div>
  );
}

function OdometerDemo() {
  const [listeners, setListeners] = useState(START_LISTENERS);
  const [billing, setBilling] = useState<keyof typeof SEAT_PRICE>("monthly");

  return (
    <div className="pzp-entrance-stats">
      <Surface className="pzp-entrance-stat">
        <p className="pzp-entrance-stat__label">Listeners this week</p>
        <p className="pzp-entrance-stat__figure">
          <Odometer value={listeners} announce="polite" />
        </p>
        <div className="pzp-entrance-row">
          <Button onClick={() => setListeners(listeners + 1)}>New listener</Button>
          <Button variant="quiet" onClick={() => setListeners(listeners + EPISODE_DROP_LISTENERS)}>
            Episode drops
          </Button>
          <Button variant="quiet" onClick={() => setListeners(START_LISTENERS)}>
            Reset
          </Button>
        </div>
      </Surface>
      <Surface className="pzp-entrance-stat">
        <p className="pzp-entrance-stat__label">Tideline Studio, per seat</p>
        <p className="pzp-entrance-stat__figure">
          <Odometer value={SEAT_PRICE[billing]} format={USD} announce="polite" />
          <span className="pzp-entrance-stat__unit"> a month</span>
        </p>
        <Segmented label="Billing period" options={BILLING_OPTIONS} value={billing} onValueChange={setBilling} />
      </Surface>
    </div>
  );
}

function AnimatedListDemo() {
  const [queue, setQueue] = useState(QUEUE);
  const drafts = DRAFTS.filter((draft) => !queue.some((episode) => episode.id === draft.id));
  const removed = QUEUE.filter((original) => !queue.some((episode) => episode.id === original.id));
  const nextUp = drafts[0] ?? removed[0];

  const moveUp = (index: number) => {
    if (index === 0) return;
    const next = [...queue];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setQueue(next);
  };
  const renderEpisode = (episode: QueuedEpisode, index: number) => (
    <Surface className="pzp-entrance-episode">
      <span className="pzp-entrance-episode__slot" aria-hidden="true">
        {index + 1}
      </span>
      <span className="pzp-entrance-episode__text">
        <strong>{episode.title}</strong>
        <span>
          {episode.guest} · {episode.minutes} min
        </span>
      </span>
      <span className="pzp-entrance-episode__actions">
        <Button variant="quiet" aria-disabled={index === 0 ? true : undefined} aria-label={`Move ${episode.title} up`} onClick={() => moveUp(index)}>
          Up
        </Button>
        <Button
          variant="quiet"
          aria-label={`Remove ${episode.title} from the queue`}
          onClick={() => setQueue(queue.filter((other) => other.id !== episode.id))}
        >
          Remove
        </Button>
      </span>
    </Surface>
  );

  return (
    <div className="pzp-entrance-stack">
      <div className="pzp-entrance-row">
        <Button disabled={!nextUp} onClick={() => nextUp && setQueue([nextUp, ...queue])}>
          Add episode
        </Button>
        <Button variant="quiet" onClick={() => setQueue([...queue].sort((a, b) => a.minutes - b.minutes))}>
          Shortest first
        </Button>
        <Button variant="quiet" onClick={() => setQueue([...queue].reverse())}>
          Reverse
        </Button>
      </div>
      <AnimatedList
        as="ol"
        label="Publishing queue"
        items={queue}
        getKey={(episode) => episode.id}
        renderItem={renderEpisode}
      />
    </div>
  );
}

function RevealDemo() {
  return (
    <div className="pzp-entrance-stack">
      <Reveal as="ul" stagger className="pzp-entrance-notes">
        {RELEASE_NOTES.map((note) => (
          <li key={note.title}>
            <Surface className="pzp-entrance-note">
              <Badge tone="primary">{note.tag}</Badge>
              <strong>{note.title}</strong>
              <span>{note.body}</span>
            </Surface>
          </li>
        ))}
      </Reveal>
      <ul className="pzp-entrance-variants">
        {REVEAL_VARIANTS.map((item) => (
          <Reveal as="li" key={item.variant} variant={item.variant} once={false}>
            <Surface tone="sunken" className="pzp-entrance-variant">
              <strong>{item.title}</strong>
              <span>{item.note}</span>
            </Surface>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

/** Every component of the "entrance" motion family, with Tideline content. */
export function MotionEntranceDemo() {
  return (
    <div className="pzp-demos">
      <DemoBlock title="SplitText" note="A headline that lands piece by piece on the spring. Screen readers get it as one sentence." isWide>
        <SplitTextDemo />
      </DemoBlock>
      <DemoBlock title="RotatingWords" note="One slot in a sentence cycles through phrases, and the sentence makes room for each.">
        <RotatingWordsDemo />
      </DemoBlock>
      <DemoBlock title="Odometer" note="Digits roll to the new value; separators and symbols hold still. The real number is read once.">
        <OdometerDemo />
      </DemoBlock>
      <DemoBlock title="AnimatedList" note="Reorder, add or remove: items glide to their new place, and focus stays with the item you moved." isWide>
        <AnimatedListDemo />
      </DemoBlock>
      <DemoBlock title="Reveal" note="Content enters as it scrolls into view: three cards in turn, then one tile per variant. Scroll away and back to see the tiles again." isWide>
        <RevealDemo />
      </DemoBlock>
    </div>
  );
}
