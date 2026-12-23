/** What a `ConfettiBurst` template ref exposes. */
export interface ConfettiBurstHandle {
  /** Fires one burst from where the component sits. Does nothing under reduced motion. */
  burst: () => void;
}

/** The two faces of a `FlipCard`, which are also its slot names. */
export type FlipCardSide = "front" | "back";

/** The token that colours a `Refraction` band. Its text colour follows. */
export type RefractionTone = "ground" | "surface" | "sunken" | "ink" | "line-strong" | "selected" | "primary" | "spark";

/** One band the light of a `Refraction` splits into. */
export interface RefractionBand {
  id: string;
  label: string;
  /** A few words under the label. */
  detail?: string;
  tone: RefractionTone;
}

/** One swatch of a `HuePicker`. */
export interface HueOption {
  label: string;
  /** Hue in degrees (0-360), as `PrismScope` takes it. */
  hue: number;
}

export type Scheme = "light" | "dark";
