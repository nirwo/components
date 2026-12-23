"use client";

import { useRef, useState } from "react";

import {
  Badge,
  Bento,
  BentoCell,
  Button,
  Dock,
  PrismScope,
  PromptBox,
  Slider,
  SplitText,
  SpotlightSurface,
  Surface,
} from "@prism/react";

import { openFrom } from "../../lib/iris";
import { ComponentGroups } from "./ComponentGroups";
import { DOCK_ITEMS } from "./icons";
import { Refraction } from "./Refraction";
import { StudioCells } from "./StudioCells";
import { StudioScreen } from "./StudioScreen";

const DEFAULT_HUE = 265;
const HUE_RAMP = "linear-gradient(to right in oklch longer hue, oklch(62% 0.2 0), oklch(62% 0.2 360))";
const PRESETS = [
  { name: "Cobalt", hue: 265 },
  { name: "Violet", hue: 300 },
  { name: "Rose", hue: 5 },
  { name: "Copper", hue: 50 },
  { name: "Fern", hue: 150 },
  { name: "Lagoon", hue: 215 },
];
const FONTS = {
  "--pz-font-display": "var(--font-bricolage), ui-sans-serif, system-ui, sans-serif",
  "--pz-font-body": "var(--font-hanken), ui-sans-serif, system-ui, sans-serif",
} as React.CSSProperties;

const USAGE = `import "@prism/tokens/tokens.css";
import "@prism/react/styles.css";
import { Button, PrismScope } from "@prism/react";

<PrismScope hue={265}>
  <Button>Publish</Button>
</PrismScope>`;

export function PrismShowcase() {
  const heroRef = useRef<HTMLElement>(null);
  const [hue, setHue] = useState(DEFAULT_HUE);
  const [activeDock, setActiveDock] = useState("episodes");
  const [lastPrompt, setLastPrompt] = useState("");

  return (
    <PrismScope hue={hue} className="pzp" style={FONTS}>
      <div className="pzp-inner">
        <section ref={heroRef} className="pzp-hero">
          <div>
            <SplitText as="h1" className="pzp-h1" by="char" stagger={22} text="One hue in. A whole interface out." />
            <p className="pzp-lede">
              Every colour in Prism comes from a single number. Drag the hue and the whole page follows, in light and
              dark.
            </p>
            <Slider
              className="pzp-hue"
              label="Hue"
              min={0}
              max={360}
              value={hue}
              onValueChange={setHue}
              format={(value) => `${value}°`}
              track={HUE_RAMP}
            />
            <div className="pzp-presets" role="group" aria-label="Try a hue">
              {PRESETS.map((preset) => (
                <button
                  key={preset.hue}
                  type="button"
                  aria-pressed={preset.hue === hue}
                  style={{ "--preset": preset.hue } as React.CSSProperties}
                  onClick={(event) => openFrom(event.currentTarget, () => setHue(preset.hue))}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
          <Refraction stageRef={heroRef} />
        </section>

        <StudioScreen />

        <section className="pzp-more" aria-label="More components">
          <Bento>
            <BentoCell span={4}>
              <SpotlightSurface>
                <h2 className="pzp-h2">Spotlight surface</h2>
                <p className="pzp-copy">
                  Move the pointer across this panel. A soft light in your hue follows it across the surface.
                </p>
                <div className="pzp-actions pzp-actions-start">
                  <Button>Primary</Button>
                  <Button variant="spark">Spark</Button>
                  <Button variant="quiet">Quiet</Button>
                  <Button variant="danger" size="sm">
                    Danger, small
                  </Button>
                </div>
                <div className="pzp-actions pzp-actions-start">
                  <Badge>Neutral</Badge>
                  <Badge tone="primary">Scheduled</Badge>
                  <Badge tone="spark">Live</Badge>
                  <Badge tone="danger">Failed</Badge>
                </div>
              </SpotlightSurface>
            </BentoCell>

            <BentoCell span={2}>
              <Surface tone="sunken" className="pzp-cell-dock">
                <h2 className="pzp-h2">Dock</h2>
                <p className="pzp-copy">Items grow as the pointer gets close.</p>
                <Dock label="Studio sections" items={DOCK_ITEMS} activeId={activeDock} onSelect={setActiveDock} />
              </Surface>
            </BentoCell>

            <BentoCell span={3}>
              <Surface className="pzp-cell-prompt">
                <h2 className="pzp-h2">Prompt box</h2>
                <p className="pzp-copy" aria-live="polite">
                  {lastPrompt ? `Sent: “${lastPrompt}”` : "Grows with your text. Enter sends, Shift+Enter adds a line."}
                </p>
                <PromptBox
                  label="Ask about this episode"
                  placeholder="Draft show notes for episode 48"
                  onSend={setLastPrompt}
                />
              </Surface>
            </BentoCell>

            <BentoCell span={3}>
              <Surface>
                <h2 className="pzp-h2">Use it</h2>
                <pre className="pzp-code" tabIndex={0}>
                  <code>{USAGE}</code>
                </pre>
              </Surface>
            </BentoCell>
            <StudioCells />
          </Bento>
        </section>

        <ComponentGroups />
      </div>
    </PrismScope>
  );
}
