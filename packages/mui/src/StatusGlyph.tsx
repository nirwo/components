// Copied from packages/react/src/StatusGlyph.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
import { cx } from "./cx";
import { STATUS_LABEL } from "./monitoring/status";

/** Health of one thing being watched. `unknown` means no reading arrived. */
export type MonitorStatus = "ok" | "warn" | "critical" | "unknown";

/** Limits for a reading. Above `warn` is degraded, above `critical` is down; `direction: "below"` flips both. */
export type MonitorThresholds = { warn: number; critical: number; direction?: "above" | "below" };

export type StatusGlyphProps = {
  status: MonitorStatus;
  /** Words for the state. Defaults to Healthy, Degraded, Down or No data. */
  label?: string;
  /** Show the words beside the shape. When hidden they are still read out. */
  isLabelShown?: boolean;
  /** A down glyph sends out a ring every couple of seconds. Turn it off in dense lists. */
  isPulsing?: boolean;
  className?: string;
};

/**
 * Health state as a shape and a colour: a ticked circle, a triangle, a pulsing diamond or a
 * dashed ring, so the state still reads without colour.
 */
export function StatusGlyph({ status, label, isLabelShown = false, isPulsing = true, className }: StatusGlyphProps) {
  const words = label ?? STATUS_LABEL[status];
  return (
    <span className={cx("pz-glyph", className)} data-status={status} data-pulse={isPulsing ? "" : undefined}>
      <span className="pz-glyph__mark" aria-hidden="true" />
      <span className={isLabelShown ? "pz-glyph__label" : "pz-sr"}>{words}</span>
    </span>
  );
}
