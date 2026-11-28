"use client";

import { useState } from "react";

import { OtpInput, PasswordField, RadioCards, SearchField, TagInput } from "@prism/react";
import type { PasswordStrength } from "@prism/react";

const PLANS = [
  { value: "solo", title: "Solo", description: "One show and five hours of audio a month.", meta: "Free" },
  { value: "studio", title: "Studio", description: "Three shows, guest invites and transcripts.", meta: "$18 a month" },
  { value: "network", title: "Network", description: "Unlimited shows with shared listener stats.", meta: "$49 a month" },
] as const;
const PLAN_NOTES = {
  solo: "You can upgrade whenever a second show comes along.",
  studio: "Billed monthly. Your first 14 days are free.",
  network: "Billed monthly. We will help you move existing shows over.",
};
const EPISODES = [
  "48. Pricing a product nobody asked for",
  "47. Hiring your first editor",
  "46. What small teams get wrong about remote work",
  "45. Burnout, and the week we skipped",
  "44. Open source as a side door",
];
const CODE_LENGTH = 6;
const MIN_PASSWORD_LENGTH = 10;
const MAX_STRENGTH = 4;

/** Rough score for the demo only: length first, then one point per kind of character beyond letters. */
function scorePassword(password: string): PasswordStrength {
  if (password.length < MIN_PASSWORD_LENGTH) return password.length === 0 ? 0 : 1;
  const extras = [/[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(password)).length;
  return Math.min(MAX_STRENGTH, 1 + extras) as PasswordStrength;
}

export function PlanCards() {
  const [plan, setPlan] = useState<(typeof PLANS)[number]["value"]>("studio");
  return <RadioCards label="Plan for your studio" options={PLANS} value={plan} onValueChange={setPlan} hint={PLAN_NOTES[plan]} />;
}

export function GuestCode() {
  const [code, setCode] = useState("");
  const [isAccepted, setIsAccepted] = useState(false);
  const onValueChange = (next: string) => {
    setCode(next);
    setIsAccepted(false);
  };

  return (
    <div>
      <OtpInput
        label="Code from your guest invite"
        length={CODE_LENGTH}
        value={code}
        onValueChange={onValueChange}
        onComplete={() => setIsAccepted(true)}
        hint="We emailed six digits to the address your host invited. Pasting works too."
      />
      <p className="pz-hint" role="status">
        {isAccepted ? `Code ${code} accepted. Opening the green room.` : ""}
      </p>
    </div>
  );
}

export function EpisodeTopics() {
  const [topics, setTopics] = useState(["Pricing", "Small teams"]);
  return (
    <TagInput
      label="Episode topics"
      value={topics}
      onValueChange={setTopics}
      placeholder="Add a topic"
      hint="Press Enter or type a comma to add one. Listeners can browse episodes by topic."
    />
  );
}

export function EpisodeSearch() {
  const [query, setQuery] = useState("");
  const matches = EPISODES.filter((title) => title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div>
      <SearchField label="Search episodes" placeholder="Title or number" shortcut="/" value={query} onValueChange={setQuery} />
      <div role="status">
        {matches.length > 0 ? (
          <ul className="pzd-forms-results" aria-label="Matching episodes">
            {matches.map((title) => (
              <li key={title} className="pzd-forms-result">
                {title}
              </li>
            ))}
          </ul>
        ) : (
          <p className="pz-hint">No episode matches that. Try a shorter word or the episode number.</p>
        )}
      </div>
    </div>
  );
}

export function StudioPassword() {
  const [password, setPassword] = useState("");
  return (
    <PasswordField
      label="Studio password"
      autoComplete="new-password"
      value={password}
      onChange={(event) => setPassword(event.target.value)}
      strength={scorePassword(password)}
      hint={`Use at least ${MIN_PASSWORD_LENGTH} characters. A capital, a number and a symbol each make it stronger.`}
    />
  );
}
