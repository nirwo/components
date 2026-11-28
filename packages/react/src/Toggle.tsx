import type { InputHTMLAttributes } from "react";

import { cx } from "./cx";

export type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: string };

/** On/off setting that applies immediately. */
export function Switch({ label, className, ...rest }: ToggleProps) {
  return (
    <label className={cx("pz-switch", className)}>
      <input type="checkbox" role="switch" {...rest} />
      {label}
    </label>
  );
}

/** A choice that is submitted with a form. */
export function Checkbox({ label, className, ...rest }: ToggleProps) {
  return (
    <label className={cx("pz-check", className)}>
      <input type="checkbox" {...rest} />
      {label}
    </label>
  );
}
