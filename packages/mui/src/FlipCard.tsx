// Copied from packages/react/src/FlipCard.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { cx } from "./cx";
import { useStrandedFocus } from "./motion/useStrandedFocus";

export type FlipCardProps = {
  /** The face shown first. */
  front: ReactNode;
  /** The face shown after the flip. It is inert until then. */
  back: ReactNode;
  /** Text of the button on the front that turns the card over, e.g. "Show the numbers". */
  flipLabel: string;
  /** Text of the button on the back that turns it front again, e.g. "Back to the episode". */
  returnLabel: string;
  /** Controlled state. Leave unset to let the card keep its own. */
  isFlipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (isFlipped: boolean) => void;
  className?: string;
};

type FaceProps = { side: "front" | "back"; isInert: boolean; label: string; onFlip: () => void; children: ReactNode };

function Face({ side, isInert, label, onFlip, children }: FaceProps) {
  return (
    <div className="pz-flip__face" data-side={side} inert={isInert}>
      <div className="pz-flip__content">{children}</div>
      <button type="button" className="pz-flip__button" onClick={onFlip}>
        {label}
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          <path
            d="M3 6.5h8.5a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2H7M3 6.5l2.5-2.5M3 6.5 5.5 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

/**
 * A card with two faces. A real button on each face turns it over on the spring; the face you
 * cannot see is inert, and the card is as tall as its taller face so nothing around it moves.
 * Keyboard focus follows every flip that hides the face it was on, whoever asked for the flip,
 * and lands on the other face's button. Under reduced motion the faces cross-fade instead of turning.
 */
export function FlipCard(props: FlipCardProps) {
  const { front, back, flipLabel, returnLabel, defaultFlipped = false, onFlippedChange, className } = props;
  const [ownFlipped, setOwnFlipped] = useState(defaultFlipped);
  const isFlipped = props.isFlipped ?? ownFlipped;
  const ref = useRef<HTMLDivElement>(null);
  const takeStrandedFocus = useStrandedFocus(ref);
  // A face only becomes inert once script runs: without script both faces are laid out to be read.
  const [isEnhanced, setIsEnhanced] = useState(false);
  useEffect(() => setIsEnhanced(true), []);

  // Nothing is remembered between flips: focus moves only when the face holding it has just gone inert.
  useLayoutEffect(() => {
    if (!takeStrandedFocus()) return;
    const side = isFlipped ? "back" : "front";
    ref.current?.querySelector<HTMLElement>(`[data-side="${side}"] > .pz-flip__button`)?.focus();
  });

  const flip = () => {
    setOwnFlipped(!isFlipped);
    onFlippedChange?.(!isFlipped);
  };

  return (
    <div ref={ref} className={cx("pz-flip", className)} data-flipped={isFlipped ? "" : undefined}>
      <div className="pz-flip__turn">
        <Face side="front" isInert={isEnhanced && isFlipped} label={flipLabel} onFlip={flip}>
          {front}
        </Face>
        <Face side="back" isInert={isEnhanced && !isFlipped} label={returnLabel} onFlip={flip}>
          {back}
        </Face>
      </div>
    </div>
  );
}
