"use client";

import { useState } from "react";

import {
  Badge,
  Bento,
  BentoCell,
  Button,
  Dock,
  HuePicker,
  PrismScope,
  PromptBox,
  Refraction,
  Slider,
  SplitText,
  SpotlightSurface,
  Surface,
} from "@prism/react";

import { ComponentGroups } from "./ComponentGroups";
import { DOCK_ITEMS } from "./icons";
import { StudioCells } from "./StudioCells";
import { StudioScreen } from "./StudioScreen";

const DEFAULT_HUE = 265;
const HUE_RAMP = "linear-gradient(to right in oklch longer hue, oklch(62% 0.2 0), oklch(62% 0.2 360))";
const PRESETS = [
  { label: "Cobalt", hue: 265 },
  { label: "Violet", hue: 300 },
  { label: "Rose", hue: 5 },
  { label: "Copper", hue: 50 },
  { label: "Fern", hue: 150 },
  { label: "Lagoon", hue: 215 },
];
/** The tokens a hue turns into, top to bottom in the order the beam fans them out. */
const TOKENS = [
  { id: "ground", label: "ground", detail: "The page", tone: "ground" },
  { id: "surface", label: "surface", detail: "Panels", tone: "surface" },
  { id: "sunken", label: "sunken", detail: "Wells and tracks", tone: "sunken" },
  { id: "ink", label: "ink", detail: "Text", tone: "ink" },
  { id: "line-strong", label: "line-strong", detail: "Control outlines", tone: "line-strong" },
  { id: "selected", label: "selected", detail: "Where you are", tone: "selected" },
  { id: "primary", label: "primary", detail: "What to press", tone: "primary" },
  { id: "spark", label: "spark", detail: "Happening now", tone: "spark" },
] as const;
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
  const [hue, setHue] = useState(DEFAULT_HUE);
  const [activeDock, setActiveDock] = useState("episodes");
  const [lastPrompt, setLastPrompt] = useState("");

  return (
    <PrismScope hue={hue} className="pzp" style={FONTS}>
      <div className="pzp-inner">
        <section className="pzp-hero" data-pz-light-stage="">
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
            <HuePicker className="pzp-presets" label="Or start from one of these" options={PRESETS} value={hue} onValueChange={setHue} />
          </div>
          <Refraction className="pzp-refraction" label="Colours generated from this hue" bands={TOKENS} />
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
