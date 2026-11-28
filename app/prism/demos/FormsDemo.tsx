"use client";

import { FileDrop, NumberStepper, Rating, Select, Textarea } from "@prism/react";

import { DemoBlock } from "./DemoBlock";
import { EpisodeSearch, EpisodeTopics, GuestCode, PlanCards, StudioPassword } from "./forms-blocks";
import "./forms.css";

const CATEGORIES = [
  { value: "business", label: "Business" },
  { value: "design", label: "Design" },
  { value: "technology", label: "Technology" },
  { value: "society", label: "Society and culture" },
];
const TIME_ZONES = [
  { value: "utc", label: "UTC" },
  { value: "jerusalem", label: "Jerusalem (UTC+2)" },
  { value: "lisbon", label: "Lisbon (UTC+0)" },
  { value: "toronto", label: "Toronto (UTC-5)" },
];
const SHOW_NOTES = "Amara explains how she priced her first product by asking ten customers what they would stop paying for.";
const SHOW_NOTES_LIMIT = 280;
const MAX_GUESTS = 8;
const AVERAGE_RATING = 4.4;

/** Showcase blocks for the forms group, set in the Tideline podcast studio. */
export function FormsDemo() {
  return (
    <>
      <DemoBlock title="Select" note="One choice from a longer list, opened with the platform's own menu.">
        <div className="pzd-forms-stack">
          <Select label="Episode category" options={CATEGORIES} defaultValue="business" hint="Used to place the episode in listener apps." />
          <Select
            label="Release time zone"
            options={TIME_ZONES}
            placeholder="Choose a time zone"
            error="Choose a time zone so we can schedule Thursday's release."
          />
        </div>
      </DemoBlock>
      <DemoBlock title="Textarea" note="Longer text, with a count that warns before the limit.">
        <Textarea
          label="Show notes"
          defaultValue={SHOW_NOTES}
          maxLength={SHOW_NOTES_LIMIT}
          hint="Shown under the player. Plain text only."
        />
      </DemoBlock>
      <DemoBlock title="Radio cards" note="One choice where each option needs a sentence of explanation." isWide>
        <PlanCards />
      </DemoBlock>
      <DemoBlock title="Number stepper" note="A small number you can type, nudge with arrow keys, or step with the buttons.">
        <div className="pzd-forms-stack">
          <NumberStepper
            label="Guest seats"
            min={1}
            max={MAX_GUESTS}
            defaultValue={2}
            hint={`Up to ${MAX_GUESTS} people can record together on the Studio plan.`}
          />
          <NumberStepper label="Intro fade in seconds" min={0} max={5} step={0.5} defaultValue={1.5} />
        </div>
      </DemoBlock>
      <DemoBlock title="Code input" note="A short verification code, one box per character.">
        <GuestCode />
      </DemoBlock>
      <DemoBlock title="Tag input" note="Free-form labels, added with Enter or a comma and never repeated.">
        <EpisodeTopics />
      </DemoBlock>
      <DemoBlock title="Rating" note="A star score to give, or an existing score to show.">
        <div className="pzd-forms-stack">
          <Rating label="How did the recording sound?" defaultValue={4} />
          <Rating label="Average listener rating for episode 48" value={AVERAGE_RATING} isReadOnly />
        </div>
      </DemoBlock>
      <DemoBlock title="File drop" note="Drop files in, or press it to open the file picker.">
        <FileDrop label="Upload the raw recording" hint="MP3 or WAV, up to 500 MB each." accept=".mp3,.wav,audio/*" multiple />
      </DemoBlock>
      <DemoBlock title="Search field" note="Search with a clear button and a reminder of the shortcut.">
        <EpisodeSearch />
      </DemoBlock>
      <DemoBlock title="Password field" note="Show or hide what you typed, with a strength reading in words.">
        <StudioPassword />
      </DemoBlock>
    </>
  );
}
