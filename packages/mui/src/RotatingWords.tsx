// Copied from packages/react/src/RotatingWords.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { cx } from "./cx";
import { useIsOnScreen } from "./motion/useIsOnScreen";
import { usePrefersReducedMotion } from "./motion/usePrefersReducedMotion";

const DEFAULT_INTERVAL_MS = 2600;

export type RotatingWordsProps = {
  /** The phrases to cycle through, in order. The first one is what the server renders. */
  words: ReadonlyArray<string>;
  /** Milliseconds each phrase stays before the next rolls in. */
  interval?: number;
  isPaused?: boolean;
  defaultIsPaused?: boolean;
  onPausedChange?: (isPaused: boolean) => void;
  /** What assistive tech reads in place of the moving slot. Defaults to the phrases joined by commas. */
  readAs?: string;
  /** Name of the slot's button while it is rotating. */
  pauseLabel?: string;
  /** Name of the slot's button while it is paused. */
  playLabel?: string;
  /** Name of the slot's button under reduced motion, where a press shows the next phrase. */
  nextLabel?: string;
  className?: string;
};

/** Keeps the slot exactly as wide as the phrase it is showing, so CSS can ease between widths. */
function useSlotWidth(slotRef: RefObject<HTMLElement | null>, index: number) {
  useLayoutEffect(() => {
    const slot = slotRef.current;
    const current = slot?.querySelector<HTMLElement>('[data-state="current"]');
    if (!slot || !current) return;
    const fit = () => slot.style.setProperty("--pz-rotator-w", `${current.getBoundingClientRect().width}px`);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(current);
    return () => observer.disconnect();
  }, [slotRef, index]);
}

function wordState(position: number, index: number, count: number): "current" | "prev" | "idle" {
  if (position === index) return "current";
  return position === (index - 1 + count) % count ? "prev" : "idle";
}

/**
 * One slot in a sentence that cycles through phrases. The slot is a button: press it to pause
 * or resume. It also holds still while hovered, focused from the keyboard, off-screen or in a
 * hidden tab. Focus left behind by a mouse press does not hold it, so resuming resumes.
 */
export function RotatingWords({
  words,
  interval = DEFAULT_INTERVAL_MS,
  isPaused,
  defaultIsPaused = false,
  onPausedChange,
  readAs,
  pauseLabel = "Pause rotating text",
  playLabel = "Resume rotating text",
  nextLabel = "Show next phrase",
  className,
}: RotatingWordsProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const slotRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [hasRolled, setHasRolled] = useState(false);
  const [inner, setInner] = useState(defaultIsPaused);
  const [isEngaged, setIsEngaged] = useState({ hover: false, focus: false });
  const isOnScreen = useIsOnScreen(rootRef);
  const isReduced = usePrefersReducedMotion();
  const isHeld = isPaused ?? inner;
  const count = words.length;
  const isRunning = !isHeld && !isEngaged.hover && !isEngaged.focus && isOnScreen && !isReduced && count > 1;

  useSlotWidth(slotRef, index);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setHasRolled(true);
      setIndex((current) => (current + 1) % count);
    }, interval);
    return () => clearInterval(timer);
  }, [isRunning, interval, count]);

  const onPress = () => {
    if (isReduced) {
      setIndex((current) => (current + 1) % count);
      return;
    }
    setInner(!isHeld);
    onPausedChange?.(!isHeld);
  };
  const reducedLabel = isReduced ? nextLabel : undefined;
  const toggleLabel = isHeld ? playLabel : pauseLabel;

  return (
    <span
      ref={rootRef}
      className={cx("pz-rotator", className)}
      data-rolling={hasRolled ? "" : undefined}
      onPointerEnter={() => setIsEngaged((state) => ({ ...state, hover: true }))}
      onPointerLeave={() => setIsEngaged((state) => ({ ...state, hover: false }))}
    >
      <span className="pz-sr">{readAs ?? words.join(", ")}</span>
      <button
        ref={slotRef}
        type="button"
        className="pz-rotator__slot"
        aria-label={reducedLabel ?? toggleLabel}
        data-paused={isHeld && !isReduced ? "" : undefined}
        onClick={onPress}
        onFocus={(event) => {
          const isKeyboardFocus = event.currentTarget.matches(":focus-visible");
          setIsEngaged((state) => ({ ...state, focus: isKeyboardFocus }));
        }}
        onBlur={() => setIsEngaged((state) => ({ ...state, focus: false }))}
      >
        {words.map((word, position) => (
          <span key={position} className="pz-rotator__word" data-state={wordState(position, index, count)} aria-hidden="true">
            {word}
          </span>
        ))}
      </button>
    </span>
  );
}
