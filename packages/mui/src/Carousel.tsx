// Copied from packages/react/src/Carousel.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { Children, useEffect, useId, useLayoutEffect, useRef } from "react";
import type { KeyboardEvent, ReactNode, RefObject } from "react";

import { CarouselControls, CarouselDots } from "./CarouselControls";
import { cx } from "./cx";
import { useAutoRotate } from "./motion/useAutoRotate";
import { useSnapCarousel } from "./motion/useSnapCarousel";
import { useStrandedFocus } from "./motion/useStrandedFocus";

export type CarouselProps = {
  /** Accessible name for the carousel, e.g. "Episode templates". */
  label: string;
  /** One slide per child. Slides per view come from the `--pz-carousel-per-view` custom property. */
  children: ReactNode;
  /** Shown beside the buttons, typically a heading. */
  heading?: ReactNode;
  /** Leading slide, as an index. Changing it scrolls there. */
  value?: number;
  defaultValue?: number;
  /** Called with the leading slide's index once scrolling has come to rest. */
  onValueChange?: (index: number) => void;
  /**
   * Advance on its own. Shows a pause button; stops on hover, on focus and off screen. Under
   * reduced motion nothing advances, so there is no pause button either.
   */
  hasAutoplay?: boolean;
  /** Milliseconds each position is held while autoplaying. */
  interval?: number;
  /** Hold autoplay still from outside. */
  isPaused?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  pauseLabel?: string;
  playLabel?: string;
  /** Names the group of position dots. */
  dotsLabel?: string;
  /** Name of each slide. Defaults to "2 of 6". */
  getSlideLabel?: (position: number, total: number) => string;
  /** Name of each position dot. Defaults to "Go to slide 2". */
  getDotLabel?: (position: number, total: number) => string;
  /** Text that stands in for the dots when there is no room for them. Defaults to "2 of 6". */
  getPositionLabel?: (position: number, total: number) => string;
  className?: string;
};

type Position = ReturnType<typeof useCarouselPosition>;

type SlidesProps = {
  id: string;
  slides: ReadonlyArray<ReactNode>;
  position: Position;
  isRotating: boolean;
  getLabel: (position: number, total: number) => string;
};

type BarProps = {
  carousel: CarouselProps;
  /** Id of the slide viewport the buttons move. */
  controls: string;
  position: Position;
  rotation: ReturnType<typeof useCarouselRotation>["control"];
};

const DEFAULT_INTERVAL = 6000;
/** Widgets that use the arrow, Home and End keys themselves. */
const KEY_ROLES = [
  "slider",
  "spinbutton",
  "scrollbar",
  "textbox",
  "combobox",
  "listbox",
  "tablist",
  "tab",
  "radiogroup",
  "radio",
  "menu",
  "menubar",
  "grid",
  "tree",
];
const KEY_ELEMENTS = ["input", "textarea", "select", "audio", "video", "[contenteditable]"];
const KEY_USERS = [...KEY_ELEMENTS, ...KEY_ROLES.map((role) => `[role="${role}"]`)].join(", ");
const slideOf = (position: number, total: number) => `${position} of ${total}`;
const goToSlide = (position: number) => `Go to slide ${position}`;

/** True when the key was already used, or belongs to a widget inside a slide that uses it. */
function isKeySpokenFor(event: KeyboardEvent<HTMLElement>): boolean {
  const widget = (event.target as HTMLElement).closest(KEY_USERS);
  return event.defaultPrevented || (widget !== null && event.currentTarget.contains(widget));
}

/** Where an arrow, Home or End key should lead, or null when the key is not one of ours. */
function keyTarget(event: KeyboardEvent<HTMLElement>, index: number, last: number): number | null {
  if (isKeySpokenFor(event)) return null;
  const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
  const forward = isRtl ? "ArrowLeft" : "ArrowRight";
  const backward = isRtl ? "ArrowRight" : "ArrowLeft";
  if (event.key === forward) return Math.min(last, index + 1);
  if (event.key === backward) return Math.max(0, index - 1);
  if (event.key === "Home") return 0;
  if (event.key === "End") return last;
  return null;
}

/** Moves the carousel when an arrow, Home or End key is meant for it. */
function steerByKey(event: KeyboardEvent<HTMLElement>, position: Position): void {
  const target = keyTarget(event, position.current, position.last);
  if (target === null) return;
  event.preventDefault();
  position.goTo(target);
}

/** Where the carousel is and how far it can go, with the `value` props wired to its movement. */
function useCarouselPosition(props: CarouselProps, count: number) {
  const { value, defaultValue, onValueChange } = props;
  const snap = useSnapCarousel(count, onValueChange);
  const { goTo } = snap;
  const last = Math.max(0, count - snap.perView);
  const initial = useRef(defaultValue);

  useEffect(() => {
    if (initial.current) goTo(initial.current, true);
  }, [goTo]);
  useEffect(() => {
    if (value !== undefined) goTo(value);
  }, [value, goTo]);

  return { ...snap, last, current: Math.min(snap.index, last) };
}

/** Autoplay, and the pause button that goes with it while there is something to pause. */
function useCarouselRotation(rootRef: RefObject<HTMLElement | null>, props: CarouselProps, position: Position) {
  const { hasAutoplay = false, interval = DEFAULT_INTERVAL, isPaused = false } = props;
  const { current, last, goTo } = position;
  const rotation = useAutoRotate(rootRef, {
    isEnabled: hasAutoplay && last > 0,
    isPaused,
    interval,
    position: current,
    onTick: () => goTo(current >= last ? 0 : current + 1),
  });
  const label = rotation.isUserPaused
    ? (props.playLabel ?? "Start slide rotation")
    : (props.pauseLabel ?? "Pause slide rotation");
  const control = rotation.canRotate
    ? { label, isPaused: rotation.isUserPaused, onToggle: rotation.toggle }
    : undefined;

  return { isRotating: rotation.isRotating, control };
}

/** The scrolling row of slides. Slides out of view are inert, and focus never goes down with one. */
function CarouselSlides({ id, slides, position, isRotating, getLabel }: SlidesProps) {
  const { viewportRef, current, perView, isReady } = position;
  const takeStrandedFocus = useStrandedFocus(viewportRef);

  // A slide that scrolls out while it holds focus hands it to the slide now leading, so the keys keep working.
  useLayoutEffect(() => {
    if (!takeStrandedFocus()) return;
    const leading = viewportRef.current?.children[current];
    if (leading instanceof HTMLElement) leading.focus({ preventScroll: true });
  });

  return (
    <div ref={viewportRef} id={id} className="pz-carousel__viewport" aria-live={isRotating ? "off" : "polite"}>
      {slides.map((slide, slideIndex) => (
        <div
          key={slideIndex}
          className="pz-carousel__slide"
          role="group"
          aria-roledescription="slide"
          aria-label={getLabel(slideIndex + 1, slides.length)}
          tabIndex={-1}
          inert={isReady && (slideIndex < current || slideIndex >= current + perView)}
        >
          {slide}
        </div>
      ))}
    </div>
  );
}

/** The heading with the pause, previous and next buttons beside it. */
function CarouselBar({ carousel, controls, position, rotation }: BarProps) {
  const { current, last, goTo } = position;

  return (
    <div className="pz-carousel__bar">
      <div className="pz-carousel__heading">{carousel.heading}</div>
      <CarouselControls
        controls={controls}
        prevLabel={carousel.prevLabel ?? "Previous slide"}
        nextLabel={carousel.nextLabel ?? "Next slide"}
        isAtStart={current === 0}
        isAtEnd={current >= last}
        onStep={(delta) => goTo(current + delta)}
        rotation={rotation}
      />
    </div>
  );
}

/** Slides on native scroll snapping, with buttons, position dots, arrow keys and optional autoplay. */
export function Carousel(props: CarouselProps) {
  const slides = Children.toArray(props.children);
  const rootRef = useRef<HTMLElement>(null);
  const viewportId = useId();
  const position = useCarouselPosition(props, slides.length);
  const rotation = useCarouselRotation(rootRef, props, position);

  return (
    <section
      ref={rootRef}
      className={cx("pz-carousel", props.className)}
      aria-roledescription="carousel"
      aria-label={props.label}
      data-rotating={rotation.isRotating ? "" : undefined}
      onKeyDown={(event) => steerByKey(event, position)}
    >
      <CarouselBar carousel={props} controls={viewportId} position={position} rotation={rotation.control} />
      <CarouselSlides
        id={viewportId}
        slides={slides}
        position={position}
        isRotating={rotation.isRotating}
        getLabel={props.getSlideLabel ?? slideOf}
      />
      <CarouselDots
        label={props.dotsLabel ?? "Choose a slide"}
        controls={viewportId}
        count={position.isReady ? position.last + 1 : slides.length}
        index={position.current}
        getLabel={props.getDotLabel ?? goToSlide}
        getPositionLabel={props.getPositionLabel ?? slideOf}
        onSelect={position.goTo}
      />
    </section>
  );
}
