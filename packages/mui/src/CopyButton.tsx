// Copied from packages/react/src/CopyButton.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useState } from "react";

import { Button } from "./Button";
import type { ButtonProps } from "./Button";
import { cx } from "./cx";
import { OverlayIcon } from "./OverlayParts";
import type { OverlayGlyph } from "./OverlayParts";

export type CopyButtonProps = {
  /** The text that goes to the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  /** Shown when the browser refuses clipboard access. */
  failedLabel?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
};

type CopyState = "idle" | "copied" | "failed";

const RESET_MS = 2000;
const STATE_GLYPHS: Record<CopyState, OverlayGlyph> = { idle: "copy", copied: "check", failed: "warning" };

/** Copies a string to the clipboard and confirms it in the label and to screen readers. */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Could not copy",
  variant = "quiet",
  size = "md",
  className,
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const labels: Record<CopyState, string> = { idle: label, copied: copiedLabel, failed: failedLabel };

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = () => {
    // Clipboard access is missing on insecure origins and can be denied; both end in the visible failed label.
    if (!navigator.clipboard) {
      setState("failed");
      return;
    }
    navigator.clipboard.writeText(value).then(
      () => setState("copied"),
      () => setState("failed"),
    );
  };

  return (
    <span className={cx("pz-copy", className)} data-state={state}>
      <Button variant={variant} size={size} onClick={copy}>
        <OverlayIcon glyph={STATE_GLYPHS[state]} className="pz-copy__icon" />
        {labels[state]}
      </Button>
      <span className="pz-sr" role="status">
        {state === "idle" ? "" : labels[state]}
      </span>
    </span>
  );
}
