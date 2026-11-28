import type { ButtonHTMLAttributes } from "react";

import { cx } from "./cx";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "spark" | "quiet" | "glass" | "danger";
  size?: "md" | "sm";
};

export function Button({ variant = "primary", size = "md", type = "button", className, ...rest }: ButtonProps) {
  return <button type={type} className={cx("pz-btn", className)} data-variant={variant} data-size={size} {...rest} />;
}
