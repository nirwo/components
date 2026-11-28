// Copied from packages/react/src/CarouselControls.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";

export type CarouselControlsProps = {
  /** Id of the slide viewport these buttons move. */
  controls: string;
  prevLabel: string;
  nextLabel: string;
  isAtStart: boolean;
  isAtEnd: boolean;
  onStep: (delta: number) => void;
  /** Present only when the carousel rotates on its own. */
  rotation?: { label: string; isPaused: boolean; onToggle: () => void };
};

export type CarouselDotsProps = {
  label: string;
  controls: string;
  count: number;
  index: number;
  getLabel: (position: number, total: number) => string;
  /** Text shown in place of the dots when they cannot all be a full touch target wide. */
  getPositionLabel: (position: number, total: number) => string;
  onSelect: (index: number) => void;
};

const CHEVRON = "M9 5l7 7-7 7";
const PAUSE = "M8 5v14M16 5v14";
const PLAY = "M8 5l11 7-11 7z";
/** Width of one dot's hit area, the smallest comfortable touch target. Matches `--pz-carousel-dot`. */
const DOT_SIZE_PX = 44;

function Icon({ path, name }: { path: string; name: string }) {
  return (
    <svg className="pz-carousel__icon" data-icon={name} viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** Pause, previous and next buttons of a `Carousel`. The pause button comes first, as the ARIA pattern asks. */
export function CarouselControls(props: CarouselControlsProps) {
  const { controls, prevLabel, nextLabel, isAtStart, isAtEnd, onStep, rotation } = props;

  return (
    <div className="pz-carousel__controls">
      {rotation ? (
        <button type="button" className="pz-carousel__btn" aria-label={rotation.label} onClick={rotation.onToggle}>
          <Icon path={rotation.isPaused ? PLAY : PAUSE} name={rotation.isPaused ? "play" : "pause"} />
        </button>
      ) : null}
      <button
        type="button"
        className="pz-carousel__btn"
        aria-label={prevLabel}
        aria-controls={controls}
        aria-disabled={isAtStart}
        onClick={() => onStep(-1)}
      >
        <Icon path={CHEVRON} name="prev" />
      </button>
      <button
        type="button"
        className="pz-carousel__btn"
        aria-label={nextLabel}
        aria-controls={controls}
        aria-disabled={isAtEnd}
        onClick={() => onStep(1)}
      >
        <Icon path={CHEVRON} name="next" />
      </button>
    </div>
  );
}

/** Whether `count` dots fit side by side in the element at full size. True until measured. */
function useHasRoomForDots(ref: RefObject<HTMLElement | null>, count: number): boolean {
  const [hasRoom, setHasRoom] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setHasRoom(element.clientWidth >= count * DOT_SIZE_PX));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, count]);

  return hasRoom;
}

/**
 * One dot per resting position of a `Carousel`, with a marker that slides to the current one.
 * Dots never shrink below a touch target: when they cannot all fit, the position is shown as text.
 */
export function CarouselDots({ label, controls, count, index, getLabel, getPositionLabel, onSelect }: CarouselDotsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hasRoom = useHasRoomForDots(ref, count);
  const vars = { "--pz-carousel-index": index } as CSSProperties;

  return (
    <div ref={ref} className="pz-carousel__nav">
      {hasRoom ? (
        <div className="pz-carousel__dots" role="group" aria-label={label} style={vars}>
          {Array.from({ length: count }, (_, dot) => (
            <button
              key={dot}
              type="button"
              className="pz-carousel__dot"
              aria-label={getLabel(dot + 1, count)}
              aria-controls={controls}
              aria-current={dot === index ? "true" : undefined}
              onClick={() => onSelect(dot)}
            />
          ))}
          <span className="pz-carousel__mark" aria-hidden="true" />
        </div>
      ) : (
        <p className="pz-carousel__position">{getPositionLabel(index + 1, count)}</p>
      )}
    </div>
  );
}
