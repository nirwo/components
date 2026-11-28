/** How a `Reveal` arrives. `rise` lifts 16px, `blur` clears a soft blur, `scale` grows from 94%. */
export type RevealVariant = "rise" | "fade" | "blur" | "scale";

/** What a `SplitText` brings in one after another. */
export type SplitTextBy = "word" | "char" | "line";

/** Elements a `SplitText` can render as. */
export type SplitTextTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";

/** Whether an `Odometer` announces each new value to screen readers. */
export type OdometerAnnounce = "off" | "polite";

/** What the default slot of an `AnimatedList` receives for each item. */
export interface AnimatedListSlotProps<T> {
  item: T;
  /** Position among the items that are staying, counted from zero. */
  index: number;
}
