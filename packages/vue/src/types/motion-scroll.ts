import type { VNode } from "vue";

/** What a `ScrollProgress` bar measures: the page, or its nearest scrolling ancestor. */
export type ScrollProgressSource = "page" | "container";

export type StickyStoryStep = {
  id: string;
  /** Short line above the title, e.g. "Step 1" or "Record". */
  eyebrow?: string;
  title: string;
  /** Plain text for the step. The slot named after the step's `id` replaces it. */
  content?: string;
};

/** Turns a 1-based position and the total into a name, e.g. "2 of 6". */
export type CarouselLabel = (position: number, total: number) => string;

export type CarouselProps = {
  /** Accessible name for the carousel, e.g. "Episode templates". */
  label: string;
  /** Shown beside the buttons, typically a heading. The `heading` slot replaces it. */
  heading?: string;
  /** Leading slide, as an index (`v-model`). Changing it scrolls there. */
  modelValue?: number;
  /** Leading slide at first when `v-model` is not bound. */
  defaultValue?: number;
  /**
   * Advance on its own. Shows a pause button; stops on hover, on focus and off screen. Under
   * reduced motion nothing advances, so there is no pause button either.
   */
  hasAutoplay?: boolean;
  /** Milliseconds each position is held while autoplaying. Defaults to 6000. */
  interval?: number;
  /** Hold autoplay still from outside. */
  isPaused?: boolean;
  /** Defaults to "Previous slide". */
  prevLabel?: string;
  /** Defaults to "Next slide". */
  nextLabel?: string;
  /** Defaults to "Pause slide rotation". */
  pauseLabel?: string;
  /** Defaults to "Start slide rotation". */
  playLabel?: string;
  /** Names the group of position dots. Defaults to "Choose a slide". */
  dotsLabel?: string;
  /** Name of each slide. Defaults to "2 of 6". */
  getSlideLabel?: CarouselLabel;
  /** Name of each position dot. Defaults to "Go to slide 2". */
  getDotLabel?: CarouselLabel;
  /** Text that stands in for the dots when there is no room for them. Defaults to "2 of 6". */
  getPositionLabel?: CarouselLabel;
};

/** Props of the private frame that `Carousel` renders once it has split its slot into slides. */
export type CarouselFrameProps = CarouselProps & {
  /** One node per slide. */
  slides: ReadonlyArray<VNode>;
};

/** State of the pause button, present only while the carousel rotates on its own. */
export type CarouselRotationControl = { label: string; isPaused: boolean };
