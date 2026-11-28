"use client";

import { useState } from "react";

import {
  Badge,
  Button,
  Carousel,
  Parallax,
  ParallaxLayer,
  ScrollProgress,
  StickyStory,
} from "@prism/react";

// Deep paths until the package index exports the motion family.

import { DemoBlock } from "./DemoBlock";
import { CleanMedia, HERO_WAVE, PublishMedia, RecordMedia, TranscriptMedia, Waveform } from "./motion-scroll-parts";
import "./motion-scroll.css";

const SHOW_NOTES = [
  "Amara Okafor runs a four-person studio that has shipped a weekly show for three years without anyone working a weekend. In this episode she walks through the calendar that makes it possible.",
  "Monday is for recording. Every guest joins from a browser link and lands on their own track, so a barking dog on one side never costs the other side a take.",
  "Tuesday is for the cut. Tideline trims the dead air first, then the team edits the transcript like a document: delete a sentence and the audio follows.",
  "Wednesday is for listening. One person who was not in the room hears the whole episode at normal speed and writes down every moment their attention drifted.",
  "Thursday at seven in the morning the episode goes out everywhere at once. Friday nobody edits. That rule, Amara says, is the one that saved the show.",
  "Jonas Lindqvist joins for the second half to talk about loudness targets, why he stopped chasing a perfect noise floor, and the one plug-in he would keep if he had to give up the rest.",
];

const TEMPLATES = [
  { name: "Interview", length: "40 to 60 min", parts: "Cold open, intro, three questions, outro", bars: 0 },
  { name: "Solo essay", length: "12 to 20 min", parts: "Hook, argument, one story, sign-off", bars: 3 },
  { name: "Roundtable", length: "45 to 70 min", parts: "Headlines, deep dive, listener mail", bars: 6 },
  { name: "Narrative", length: "25 to 35 min", parts: "Scene, turn, tape, reflection, credits", bars: 9 },
  { name: "Live call-in", length: "60 min", parts: "Welcome, queue, three calls, wrap", bars: 12 },
  { name: "Trailer", length: "90 seconds", parts: "Promise, best clip, date, subscribe", bars: 15 },
];
const TEMPLATE_BARS = 12;

const STORY = [
  {
    id: "record",
    eyebrow: "Monday",
    title: "Everyone on their own track",
    content: "Send a link. Guests record in the browser, each on a separate track, with a local backup in case the call drops.",
    media: <RecordMedia />,
  },
  {
    id: "clean",
    eyebrow: "Tuesday",
    title: "Cut the silence, keep the pauses",
    content: "Tideline finds the dead air and leaves the beats that carry meaning. You approve the trim in one pass.",
    media: <CleanMedia />,
  },
  {
    id: "edit",
    eyebrow: "Wednesday",
    title: "Edit the words, not the waves",
    content: "Strike a sentence in the transcript and the audio follows. Filler words go with one click, and nothing is destroyed.",
    media: <TranscriptMedia />,
  },
  {
    id: "publish",
    eyebrow: "Thursday",
    title: "Out everywhere at seven",
    content: "Schedule once. The episode, the show notes and the chapter marks reach every directory at the same minute.",
    media: <PublishMedia />,
  },
];

function TemplateCard({ template }: { template: (typeof TEMPLATES)[number] }) {
  const levels = [...HERO_WAVE, ...HERO_WAVE].slice(template.bars, template.bars + TEMPLATE_BARS);

  return (
    <article className="pzp-ms-template">
      <Waveform levels={levels} />
      <h4 className="pzp-ms-template__name">{template.name}</h4>
      <p className="pzp-ms-template__parts">{template.parts}</p>
      <div className="pzp-ms-template__foot">
        <span>{template.length}</span>
        <Button size="sm" variant="quiet">
          Use template
        </Button>
      </div>
    </article>
  );
}

function ReadingPane() {
  return (
    <div className="pzp-ms-reader" role="region" aria-label="Show notes for episode 48" tabIndex={0}>
      <ScrollProgress source="container" label="Reading progress" />
      <div className="pzp-ms-reader__text">
        <Badge tone="primary">Episode 48</Badge>
        <h4 className="pzp-ms-reader__title">The four-day studio</h4>
        {SHOW_NOTES.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}

function DepthHero() {
  return (
    <Parallax className="pzp-ms-hero" depth={36}>
      <ParallaxLayer speed={-1.6} isDecorative className="pzp-ms-hero__glow" />
      <ParallaxLayer speed={-0.7} isDecorative className="pzp-ms-hero__rings" />
      <ParallaxLayer speed={0} className="pzp-ms-hero__copy">
        <Badge tone="spark">New in Tideline 3</Badge>
        <h4 className="pzp-ms-hero__title">Cut the silence. Keep the story.</h4>
        <p className="pzp-ms-hero__lede">
          Tideline trims dead air, levels every voice and hands you a transcript you can edit like a document.
        </p>
        <div className="pzp-ms-hero__actions">
          <Button>Start a free show</Button>
          <Button variant="quiet">Hear a sample</Button>
        </div>
      </ParallaxLayer>
      <ParallaxLayer speed={1.4} isDecorative className="pzp-ms-hero__float">
        <span className="pzp-ms-chip" data-corner="top">
          <Waveform levels={HERO_WAVE.slice(0, TEMPLATE_BARS)} tone="spark" />
          4 min 12 s trimmed
        </span>
        <span className="pzp-ms-chip" data-corner="bottom">
          Transcript ready, 6,412 words
        </span>
      </ParallaxLayer>
    </Parallax>
  );
}

/** Scroll and sequence: progress, a pinned story, a carousel and parallax depth. */
export function MotionScrollDemo() {
  const [day, setDay] = useState(STORY[0].eyebrow);

  return (
    <>
      <DemoBlock title="ScrollProgress" note="Fills as a page or a scrolling pane is read. Scroll the show notes.">
        <ReadingPane />
      </DemoBlock>
      <DemoBlock title="Parallax" note="Layers drift at different speeds as the section crosses the viewport.">
        <DepthHero />
      </DemoBlock>
      <DemoBlock
        title="Carousel"
        note="Native scroll snapping with buttons, dots, arrow keys and autoplay you can pause."
        isWide
      >
        <Carousel
          className="pzp-ms-carousel"
          label="Episode templates"
          heading={<p className="pzp-ms-carousel__heading">Start from a template</p>}
          hasAutoplay
        >
          {TEMPLATES.map((template) => (
            <TemplateCard key={template.name} template={template} />
          ))}
        </Carousel>
      </DemoBlock>
      <DemoBlock title="StickyStory" note="Steps scroll past while the picture for the current step stays pinned." isWide>
        <p className="pzp-ms-day">
          Now showing: {day}
        </p>
        <StickyStory
          label="A week of making an episode"
          headingLevel={4}
          steps={STORY}
          onActiveChange={(_id, index) => setDay(STORY[index]?.eyebrow ?? "")}
        />
      </DemoBlock>
    </>
  );
}
