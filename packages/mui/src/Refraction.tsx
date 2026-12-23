// Copied from packages/react/src/Refraction.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { Button } from "./Button";
import { cx } from "./cx";
import { createPrismLight } from "./motion/prismLight";
import type { PrismLight } from "./motion/prismLight";

const MAX_BANDS = 8;

export type RefractionTone = "ground" | "surface" | "sunken" | "ink" | "line-strong" | "selected" | "primary" | "spark";

export type RefractionBand = {
  id: string;
  label: string;
  /** A few words under the label. */
  detail?: string;
  /** The token that colours the band. Its text colour follows. */
  tone: RefractionTone;
};

export type RefractionProps = {
  /** Describes the picture to assistive tech, such as "Formats made from one recording". */
  label: string;
  /** What the light splits into, top to bottom. Two to eight; more are left out. */
  bands: ReadonlyArray<RefractionBand>;
  /** Text of the button that stops the light. */
  pauseLabel?: string;
  /** Text of the same button while the light is stopped. */
  playLabel?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * A beam goes into a glass prism and leaves as labelled bands: one thing in, several things out.
 * Use it once, as a page's opening picture. The light follows the pointer over the component, or
 * over the nearest ancestor with `data-pz-light-stage`. It is WebGL, stops off-screen, comes with
 * its own pause button and stands still under reduced motion; without WebGL a drawing takes its
 * place. It paints an opaque ground: on anything but the page, set `--pz-refraction-ground` to the
 * colour behind it. `--pz-refraction-height` sets its height and `--pz-refraction-reach` (a
 * percentage) lets the light run out to the left, behind a headline.
 */
export function Refraction({
  label,
  bands,
  pauseLabel = "Pause light",
  playLabel = "Play light",
  className,
  style,
}: RefractionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const lightRef = useRef<PrismLight | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const shown = bands.slice(0, MAX_BANDS);

  useEffect(() => {
    const light = rootRef.current && createPrismLight(rootRef.current);
    lightRef.current = light;
    return () => light?.destroy();
  }, []);
  useEffect(() => lightRef.current?.setPaused(isPaused), [isPaused]);

  return (
    <figure
      ref={rootRef}
      className={cx("pz-refraction", className)}
      aria-label={label}
      style={{ "--pz-n": shown.length, ...style } as CSSProperties}
    >
      <canvas className="pz-refraction__light" aria-hidden="true" />
      <div className="pz-refraction__glass" aria-hidden="true">
        <div className="pz-refraction__mark" />
        <svg className="pz-refraction__prism" viewBox="0 0 200 180">
          <line className="pz-refraction__ray" x1="-60" y1="112" x2="52" y2="96" />
          <path className="pz-refraction__body" d="M100 8 L192 168 H8 Z" />
          <path className="pz-refraction__inside" d="M52 96 L142 82 L152 100 Z" />
          <path className="pz-refraction__edge" d="M100 8 L8 168" />
        </svg>
      </div>
      <ul className="pz-refraction__bands">
        {shown.map((band, index) => (
          <li
            key={band.id}
            className="pz-refraction__band"
            data-tone={band.tone}
            style={{ "--pz-i": index } as CSSProperties}
          >
            <span>{band.label}</span>
            {band.detail ? <small>{band.detail}</small> : null}
          </li>
        ))}
      </ul>
      <div className="pz-refraction__pause">
        <Button variant="quiet" size="sm" onClick={() => setIsPaused(!isPaused)}>
          {isPaused ? playLabel : pauseLabel}
        </Button>
      </div>
    </figure>
  );
}
