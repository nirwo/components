// Copied from packages/react/src/OrbitTimeline.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useState } from "react";
import type { CSSProperties } from "react";

import { cx } from "./cx";

export type OrbitStep = { id: string; label: string; detail?: string };

export type OrbitTimelineProps = {
  /** Accessible name for the group, e.g. "Episode pipeline". */
  label: string;
  /** Steps in order, clockwise from the top. Works best with 3 to 8. */
  steps: ReadonlyArray<OrbitStep>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
};

/** Ordered steps on a ring. The arc fills up to the chosen step, whose detail shows in the centre. */
export function OrbitTimeline({
  label,
  steps,
  value,
  defaultValue,
  onValueChange,
  size = 300,
  className,
}: OrbitTimelineProps) {
  const [inner, setInner] = useState(defaultValue ?? steps[0]?.id);
  const selectedId = value ?? inner;
  const selectedIndex = Math.max(0, steps.findIndex((step) => step.id === selectedId));
  const selected = steps[selectedIndex];
  const vars = { "--pz-size": `${size}px`, "--pz-n": steps.length, "--pz-i": selectedIndex } as CSSProperties;

  return (
    <div role="group" aria-label={label} className={cx("pz-orbit", className)} style={vars}>
      <div className="pz-orbit__ring" aria-hidden="true" />
      {steps.map((step, index) => (
        <button
          key={step.id}
          type="button"
          className="pz-orbit__node"
          aria-pressed={index === selectedIndex}
          aria-label={`Step ${index + 1}: ${step.label}`}
          data-done={index < selectedIndex ? "" : undefined}
          style={{ "--pz-a": `${(index / steps.length) * 360}deg` } as CSSProperties}
          onClick={() => {
            setInner(step.id);
            onValueChange?.(step.id);
          }}
        >
          {index + 1}
        </button>
      ))}
      {selected ? (
        <div className="pz-orbit__centre" aria-live="polite">
          <p className="pz-orbit__title">{selected.label}</p>
          {selected.detail ? <p className="pz-orbit__detail">{selected.detail}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
