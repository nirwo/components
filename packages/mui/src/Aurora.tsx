// Copied from packages/react/src/Aurora.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cx } from "./cx";
import { clamp } from "./motion/pointerMotion";
import { useIsOnScreen } from "./motion/useIsOnScreen";

const DEFAULT_INTENSITY = 0.7;
const RAYS = ["hue", "warm", "cool", "spark"] as const;

export type AuroraProps = {
  /** Stops the drift where it is. Give people a control for this: the loop never ends by itself. */
  isPaused?: boolean;
  /** Strength of the light from 0 (off) to 1 (full). It only fades the light; see the note on contrast. */
  intensity?: number;
  /** Content to sit in front of the light, such as a hero. */
  children?: ReactNode;
  className?: string;
};

/**
 * A slow backdrop of drifting light for a hero: the hue, its two neighbours and a trace of spark.
 * Decorative and hidden from assistive tech. Text stays readable because the light is held near
 * the ground's own lightness (pale in light mode, deep in dark mode), so `--pz-ink` and
 * `--pz-ink-soft` keep at least 4.5:1 on the brightest point at full intensity. The drift stops
 * while off-screen, while the tab is hidden, and under reduced motion.
 */
export function Aurora({ isPaused = false, intensity = DEFAULT_INTENSITY, children, className }: AuroraProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isOnScreen = useIsOnScreen(ref);
  const vars = { "--pz-aurora-intensity": clamp(intensity, 0, 1) } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx("pz-aurora", className)}
      data-paused={isPaused || !isOnScreen ? "" : undefined}
      style={vars}
    >
      <div className="pz-aurora__light" aria-hidden="true">
        {RAYS.map((ray) => (
          <span key={ray} className="pz-aurora__ray" data-ray={ray} />
        ))}
      </div>
      {children === undefined ? null : <div className="pz-aurora__content">{children}</div>}
    </div>
  );
}
