// Copied from packages/react/src/LiveCounter.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Badge } from "./Badge";
import { Button } from "./Button";
import { cx } from "./cx";
import { Surface } from "./Surface";

const DEFAULT_ANNOUNCE_MS = 10_000;

export type LiveCounterProps = {
  title: string;
  /** The current reading. Pass a new value whenever it changes. */
  value: number;
  /** What is being counted, e.g. "listening now". */
  unit: string;
  format?: (value: number) => string;
  isPaused?: boolean;
  defaultIsPaused?: boolean;
  onPausedChange?: (isPaused: boolean) => void;
  /** Screen readers hear the value at most this often. */
  announceEveryMs?: number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

type Snapshot = { now: number; before: number };

/** Samples a fast-changing value on a slow clock, keeping the sample before it for comparison. */
function useSnapshot(value: number, isPaused: boolean, intervalMs: number): Snapshot {
  const latest = useRef(value);
  const [snapshot, setSnapshot] = useState<Snapshot>({ now: value, before: value });

  useEffect(() => {
    latest.current = value;
  }, [value]);

  useEffect(() => {
    if (isPaused) return undefined;
    const sample = () =>
      setSnapshot((previous) =>
        previous.now === latest.current ? previous : { now: latest.current, before: previous.now },
      );
    const timer = setInterval(sample, intervalMs);
    return () => clearInterval(timer);
  }, [isPaused, intervalMs]);

  return snapshot;
}

function describeChange(delta: number, format: (value: number) => string) {
  if (delta > 0) return { direction: "up", text: `Up ${format(delta)} from a moment ago` };
  if (delta < 0) return { direction: "down", text: `Down ${format(-delta)} from a moment ago` };
  return { direction: "flat", text: "No change from a moment ago" };
}

/** A live number with a pause control. Screen readers hear it on a slow clock, and not at all while paused. */
export function LiveCounter({
  title,
  value,
  unit,
  format = String,
  isPaused,
  defaultIsPaused = false,
  onPausedChange,
  announceEveryMs = DEFAULT_ANNOUNCE_MS,
  headingLevel = 3,
  className,
}: LiveCounterProps) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultIsPaused);
  const [frozen, setFrozen] = useState<number | null>(null);
  const isHeld = isPaused ?? inner;
  const [wasHeld, setWasHeld] = useState(isHeld);
  // Freezes the figure at the moment of pausing, whether the button or the `isPaused` prop paused it.
  if (wasHeld !== isHeld) {
    setWasHeld(isHeld);
    setFrozen(isHeld ? value : null);
  }
  const snapshot = useSnapshot(value, isHeld, announceEveryMs);
  const shown = isHeld ? (frozen ?? snapshot.now) : value;
  const change = describeChange(shown - snapshot.before, format);
  const Heading = `h${headingLevel}` as const;

  const toggle = () => {
    const next = !isHeld;
    setInner(next);
    onPausedChange?.(next);
  };

  return (
    <Surface role="group" aria-labelledby={titleId} className={cx("pz-widget", className)}>
      <div className="pz-widget__head">
        <Heading id={titleId} className="pz-widget__title">
          {title}
        </Heading>
        <Badge tone={isHeld ? "neutral" : "primary"} className={isHeld ? undefined : "pz-live__badge"}>
          {isHeld ? "Paused" : "Live"}
        </Badge>
      </div>
      <div>
        <p className="pz-widget__figure">{format(shown)}</p>
        <p className="pz-widget__note">{unit}</p>
      </div>
      <p className="pz-trend" data-direction={change.direction}>
        {change.text}
      </p>
      <p className="pz-sr" aria-live={isHeld ? "off" : "polite"} aria-atomic="true">
        {format(snapshot.now)} {unit}
      </p>
      <Button variant="quiet" className="pz-widget__action" onClick={toggle}>
        {isHeld ? "Resume updates" : "Pause updates"}
      </Button>
    </Surface>
  );
}
