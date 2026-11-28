// Copied from packages/react/src/CodeBlock.tsx by tools/build-mui.mjs. Edit the React file, then run the tool.
"use client";

import { useEffect, useState } from "react";

import { Button } from "./Button";
import { cx } from "./cx";

const COPY_FEEDBACK_MS = 2000;

type CopyStatus = "idle" | "copied" | "failed";

export type CodeBlockProps = {
  code: string;
  /** Shown in the header and used to name the block. */
  filename?: string;
  /** Names the scrollable code area when there is no filename. */
  label?: string;
  copyLabel?: string;
  copiedLabel?: string;
  copyFailedLabel?: string;
  className?: string;
};

/** A snippet to read or copy. Long lines scroll sideways inside the block. */
export function CodeBlock({
  code,
  filename,
  label = "Code",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  copyFailedLabel = "Could not copy. Select the text instead.",
  className,
}: CodeBlockProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle") return undefined;
    const timer = window.setTimeout(() => setStatus("idle"), COPY_FEEDBACK_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      // Clipboard access can be refused by the browser or the page's permissions; the user is told below.
      setStatus("failed");
    }
  };

  const messages: Record<CopyStatus, string> = { idle: "", copied: copiedLabel, failed: copyFailedLabel };

  return (
    <div className={cx("pz-code", className)}>
      <div className="pz-code__head">
        {filename ? (
          <span className="pz-code__name" dir="ltr">
            {filename}
          </span>
        ) : null}
        <span className="pz-code__status" role="status" data-status={status}>
          {messages[status]}
        </span>
        <Button variant="quiet" size="sm" className="pz-code__copy" onClick={copy}>
          {copyLabel}
        </Button>
      </div>
      <pre className="pz-code__pre" role="region" aria-label={filename ?? label} tabIndex={0} dir="ltr">
        <code className="pz-code__code">{code}</code>
      </pre>
    </div>
  );
}
