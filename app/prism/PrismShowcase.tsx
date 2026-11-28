"use client";

import { useState } from "react";

import {
  Badge,
  Bento,
  BentoCell,
  Button,
  Dock,
  PrismScope,
  PromptBox,
  Slider,
  SpotlightSurface,
  Surface,
} from "@prism/react";

import { ComponentGroups } from "./ComponentGroups";
import { DOCK_ITEMS } from "./icons";
import { PublishPanel } from "./PublishPanel";
import { StudioCells } from "./StudioCells";

const DEFAULT_HUE = 265;
const HUE_RAMP = "linear-gradient(to right in oklch longer hue, oklch(62% 0.2 0), oklch(62% 0.2 360))";
const SWATCHES = ["ground", "surface", "sunken", "line", "ink-soft", "ink", "primary", "spark", "danger"];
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
        <section className="pzp-hero">
          <div>
            <h1 className="pzp-h1">One hue in. A whole interface out.</h1>
            <p className="pzp-lede">
              Prism is a React kit whose colours all come from a single number. Drag the hue and every component on this
              page follows, in light and dark.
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
            <ul className="pzp-swatches" aria-label="Colours generated from this hue">
              {SWATCHES.map((name) => (
                <li key={name}>
                  <span style={{ background: `var(--pz-${name})` }} />
                  {name}
                </li>
              ))}
            </ul>
          </div>
          <PublishPanel />
        </section>

        <section className="pzp-more" aria-label="More components">
          <Bento>
            <BentoCell span={4}>
              <SpotlightSurface>
                <h2 className="pzp-h2">Spotlight surface</h2>
                <p className="pzp-copy">
                  Move the pointer across this panel. The light uses the spark colour, so it always complements the hue
                  you picked.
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
                <Dock label="Studio" items={DOCK_ITEMS} activeId={activeDock} onSelect={setActiveDock} />
              </Surface>
            </BentoCell>

            <BentoCell span={3}>
              <div className="pzp-cell-prompt">
                <h2 className="pzp-h2">Prompt box</h2>
                <p className="pzp-copy" aria-live="polite">
                  {lastPrompt ? `Sent: “${lastPrompt}”` : "Grows with your text. Enter sends, Shift+Enter adds a line."}
                </p>
                <PromptBox
                  label="Ask about this episode"
                  placeholder="Draft show notes for episode 48"
                  onSend={setLastPrompt}
                />
              </div>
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
