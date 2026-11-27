import { cx } from "./cx";

export type SpinnerProps = { label?: string; isLabelVisible?: boolean; className?: string };

/** Says that something is in progress when the amount of work is unknown. */
export function Spinner({ label = "Loading", isLabelVisible = true, className }: SpinnerProps) {
  return (
    <span role="status" className={cx("pz-spinner", className)}>
      <span className="pz-spinner__ring" aria-hidden="true" />
      <span className={isLabelVisible ? undefined : "pz-sr"}>{label}</span>
    </span>
  );
}
