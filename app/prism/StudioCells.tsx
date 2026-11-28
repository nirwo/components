"use client";

import { useEffect, useState } from "react";

import {
  AvatarStack,
  Badge,
  BentoCell,
  Button,
  CommandPalette,
  Marquee,
  OrbitTimeline,
  Sparkline,
  Spinner,
  Surface,
} from "@prism/react";

const PIPELINE = [
  { id: "record", label: "Record", detail: "Two tracks, 54 minutes." },
  { id: "edit", label: "Edit", detail: "Cut to 41 minutes." },
  { id: "master", label: "Master", detail: "Levelled to -16 LUFS." },
  { id: "review", label: "Review", detail: "Waiting on the guest." },
  { id: "publish", label: "Publish", detail: "Goes out Thursday 07:00." },
];
const LISTENS = [820, 910, 880, 1040, 1010, 1190, 1150, 1320, 1280, 1460, 1390, 1580, 1710, 1840];
const GUESTS = [{ name: "Amara Okafor" }, { name: "Jonas Lindqvist" }, { name: "Mei Tanaka" }, { name: "Rafael Souza" }, { name: "Priya Nair" }, { name: "Tom Becker" }];
const TOPICS = ["Small teams", "Pricing", "Hiring", "Design systems", "Remote work", "Fundraising", "Burnout", "Open source"];
const COMMANDS = [
  { id: "new", label: "New episode", hint: "N" },
  { id: "publish", label: "Publish episode 48" },
  { id: "notes", label: "Draft show notes" },
  { id: "invite", label: "Invite a guest" },
  { id: "export", label: "Export listener stats" },
  { id: "theme", label: "Switch light and dark" },
];
const thousands = new Intl.NumberFormat("en-US");

/** Second row of the showcase: the pieces a studio dashboard would use. */
export function StudioCells() {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [lastCommand, setLastCommand] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setIsPaletteOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <BentoCell span={3}>
        <Surface className="pzp-orbit-cell">
          <div>
            <h2 className="pzp-h2">Orbit timeline</h2>
            <p className="pzp-copy">Pick a step. The arc fills up to it and the centre explains it.</p>
          </div>
          <OrbitTimeline label="Episode pipeline" steps={PIPELINE} defaultValue="master" size={280} />
        </Surface>
      </BentoCell>

      <BentoCell span={3}>
        <Surface className="pzp-stats">
          <Sparkline label="Listens per day, last 14 days" values={LISTENS} format={(value) => thousands.format(value)} />
          <div className="pzp-row">
            <AvatarStack label="Guests this season" people={GUESTS} max={4} />
            <Spinner label="Syncing stats" />
          </div>
        </Surface>
      </BentoCell>

      <BentoCell span={6}>
        <div className="pzp-palette-cell">
          <div>
            <h2 className="pzp-h2">Command palette</h2>
            <p className="pzp-copy" aria-live="polite">
              {lastCommand ? `Ran: ${lastCommand}` : "Open it with the button, or press Ctrl K or ⌘K."}
            </p>
          </div>
          <Button variant="glass" onClick={() => setIsPaletteOpen(true)}>
            Open commands
          </Button>
        </div>
      </BentoCell>

      <BentoCell span={6}>
        <Marquee duration={36}>
          {TOPICS.map((topic) => (
            <Badge key={topic} tone="primary">
              {topic}
            </Badge>
          ))}
        </Marquee>
      </BentoCell>

      <CommandPalette
        open={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        label="Commands"
        commands={COMMANDS}
        placeholder="Search commands"
        onRun={(id) => setLastCommand(COMMANDS.find((command) => command.id === id)?.label ?? "")}
      />
    </>
  );
}
