"use client";

import { useCallback, useRef, useState } from "react";
import type { RefObject } from "react";

import { Button } from "@prism/react";

import { usePrismLight } from "./light/usePrismLight";
import { useMedia } from "./light/useMedia";

/** The tokens a hue turns into, top to bottom in the order the beam fans them out. */
const TOKENS = [
  { name: "ground", use: "The page" },
  { name: "surface", use: "Panels" },
  { name: "sunken", use: "Wells and tracks" },
  { name: "ink", use: "Text" },
  { name: "line-strong", use: "Control outlines" },
  { name: "selected", use: "Where you are" },
  { name: "primary", use: "What to press" },
  { name: "spark", use: "Happening now" },
] as const;
const TOKEN_NAMES = TOKENS.map(({ name }) => name);

const BAND_HEIGHT = 100 / TOKENS.length;
/** Where the light leaves the glass, in percent of the picture's height. */
const EXIT = { top: 45, height: 13 };

function fanPoints(index: number) {
  const from = EXIT.top + (index * EXIT.height) / TOKENS.length;
  const to = EXIT.top + ((index + 1) * EXIT.height) / TOKENS.length;
  return `0,${from} 100,${index * BAND_HEIGHT} 100,${(index + 1) * BAND_HEIGHT} 0,${to}`;
}

/**
 * One ray goes into a prism and leaves as the kit's own tokens. Every colour here is a live token.
 * The moving picture is WebGL; the drawing under it shows on the server and where WebGL is missing.
 */
export function Refraction({ stageRef }: { stageRef: RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLUListElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const isStill = useMedia("(prefers-reduced-motion: reduce)");
  const onReady = useCallback(() => setIsReady(true), []);

  usePrismLight({ canvasRef, glassRef, rowsRef, stageRef, tokens: TOKEN_NAMES, isPaused, isStill, onReady });

  return (
    <figure className="pzp-refraction" aria-label="Colours generated from this hue" data-live={isReady ? "" : undefined}>
      <canvas ref={canvasRef} className="pzp-refraction__light" aria-hidden="true" />
      <div className="pzp-refraction__glass" aria-hidden="true">
        <div ref={glassRef} className="pzp-refraction__mark" />
        <svg className="pzp-refraction__fan" viewBox="0 0 100 100" preserveAspectRatio="none">
          {TOKENS.map(({ name }, index) => (
            <polygon key={name} points={fanPoints(index)} fill={`var(--pz-${name})`} />
          ))}
        </svg>
        <svg className="pzp-refraction__prism" viewBox="0 0 200 180">
          <line className="pzp-refraction__ray" x1="-60" y1="112" x2="52" y2="96" />
          <path className="pzp-refraction__body" d="M100 8 L192 168 H8 Z" />
          <path className="pzp-refraction__inside" d="M52 96 L142 82 L152 100 Z" />
          <path className="pzp-refraction__edge" d="M100 8 L8 168" />
        </svg>
      </div>
      <ul ref={rowsRef} className="pzp-refraction__tokens">
        {TOKENS.map(({ name, use }) => (
          <li key={name} data-token={name}>
            <span>{name}</span>
            <small>{use}</small>
          </li>
        ))}
      </ul>
      {isReady && !isStill ? (
        <div className="pzp-refraction__pause">
          <Button variant="quiet" size="sm" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? "Play light" : "Pause light"}
          </Button>
        </div>
      ) : null}
    </figure>
  );
}
