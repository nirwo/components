// Copied from packages/react/src/StickyStory.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";
import { useActiveStep } from "./motion/useActiveStep";

export type StickyStoryStep = {
  id: string;
  /** Short line above the title, e.g. "Step 1" or "Record". */
  eyebrow?: string;
  title: string;
  content: ReactNode;
  /** Shown with the step. On wide screens it is pinned beside the steps and cross-fades in when its step is active. */
  media: ReactNode;
};

export type StickyStoryProps = {
  /** Accessible name for the section, e.g. "How an episode gets made". */
  label: string;
  steps: ReadonlyArray<StickyStoryStep>;
  headingLevel?: 2 | 3 | 4;
  /** Side the pinned media sits on, on wide screens. */
  mediaSide?: "start" | "end";
  /** Called when a different step reaches the middle of the viewport, or receives keyboard focus. */
  onActiveChange?: (id: string, index: number) => void;
  className?: string;
};

const TEXT_SELECTOR = ".pz-sticky-story__text";

/**
 * Scrollytelling section: the steps scroll past while the media for the current step stays pinned.
 * On narrow screens, and without script, it is a plain sequence of steps, each with its media.
 * The server and the first client render are the same markup with the first step current; the
 * cross-fade switches on with the first reading of the scroll position, in a single update.
 */
export function StickyStory({
  label,
  steps,
  headingLevel = 3,
  mediaSide = "end",
  onActiveChange,
  className,
}: StickyStoryProps) {
  const rootRef = useRef<HTMLElement>(null);
  const story = useActiveStep(rootRef, {
    selector: TEXT_SELECTOR,
    stepsKey: steps.map((step) => step.id).join(" "),
    onChange: (index) => {
      const step = steps[index];
      if (step) onActiveChange?.(step.id, index);
    },
  });
  // Steps can be taken away while a later one is active; the last one left then takes over.
  const active = Math.min(story.active, steps.length - 1);
  const Heading = `h${headingLevel}` as const;
  const vars = { "--pz-story-steps": steps.length } as CSSProperties;

  return (
    <section
      ref={rootRef}
      className={cx("pz-sticky-story", className)}
      aria-label={label}
      data-media-side={mediaSide}
      data-enhanced={story.isEnhanced ? "" : undefined}
      style={vars}
    >
      <div className="pz-sticky-story__grid">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className="pz-sticky-story__step"
            data-step=""
            data-active={index === active ? "" : undefined}
            style={{ "--pz-story-row": index + 1 } as CSSProperties}
          >
            <div className="pz-sticky-story__text" data-index={index}>
              {step.eyebrow ? <p className="pz-sticky-story__eyebrow">{step.eyebrow}</p> : null}
              <Heading className="pz-sticky-story__title">{step.title}</Heading>
              <div className="pz-sticky-story__body">{step.content}</div>
            </div>
            <div className="pz-sticky-story__media">
              <div className="pz-sticky-story__frame">{step.media}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
