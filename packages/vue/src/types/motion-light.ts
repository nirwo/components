/** What a `ConfettiBurst` template ref exposes. */
export interface ConfettiBurstHandle {
  /** Fires one burst from where the component sits. Does nothing under reduced motion. */
  burst: () => void;
}

/** The two faces of a `FlipCard`, which are also its slot names. */
export type FlipCardSide = "front" | "back";
