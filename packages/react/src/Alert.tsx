import type { ReactNode } from "react";

import { cx } from "./cx";
import { OverlayIcon } from "./OverlayParts";
import type { OverlayGlyph } from "./OverlayParts";

export type AlertTone = "neutral" | "primary" | "danger";

export type AlertProps = {
  /** Danger is announced at once (role="alert"); the others wait their turn (role="status"). */
  tone?: AlertTone;
  title: string;
  /** The body: what happened and what to do next. */
  children?: ReactNode;
  /** Replaces the default icon for the tone. Treated as decoration. */
  icon?: ReactNode;
  /** Buttons or links that act on the message. */
  actions?: ReactNode;
  className?: string;
};

const TONE_GLYPHS: Record<AlertTone, OverlayGlyph> = { neutral: "info", primary: "check", danger: "warning" };

/** Inline message that stays in the page flow next to the thing it is about. */
export function Alert({ tone = "neutral", title, children, icon, actions, className }: AlertProps) {
  return (
    <div className={cx("pz-alert", className)} data-tone={tone} role={tone === "danger" ? "alert" : "status"}>
      <span className="pz-alert__icon" aria-hidden="true">
        {icon ?? <OverlayIcon glyph={TONE_GLYPHS[tone]} />}
      </span>
      <div className="pz-alert__text">
        <p className="pz-alert__title" dir="auto">
          {title}
        </p>
        {children ? <div className="pz-alert__body">{children}</div> : null}
        {actions ? <div className="pz-alert__actions">{actions}</div> : null}
      </div>
    </div>
  );
}
