"use client";

import { useEffect, useState } from "react";

type Phase = "error" | "loading" | "done";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type RetryPanelProps = {
  message?: string;
};

/** An error that can be tried again. */
export function RetryPanel({
  message = "The cedar lane did not answer. The last seal is still in place.",
}: RetryPanelProps) {
  const [phase, setPhase] = useState<Phase>("error");

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => setPhase("done"), 900);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <section className={shell} aria-label="Retry panel">
      <h3 className="text-sm font-medium tracking-tight">Retry panel</h3>
      <div role="status" aria-live="polite" className="mt-3">
        {phase === "done" ? (
          <p className="text-sm text-[#1f6a4e] dark:text-[#8fd0b4]">The lane answered. Build 208 is intact.</p>
        ) : (
          <p className="text-sm">{phase === "loading" ? "Checking the cedar lane…" : message}</p>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        {phase === "done" ? (
          <button
            type="button"
            onClick={() => setPhase("error")}
            className={`rounded-full border border-[#e4dcd0] px-3 py-1.5 text-xs font-medium dark:border-[#34302a] ${quiet}`}
          >
            Show the error
          </button>
        ) : (
          <button
            type="button"
            disabled={phase === "loading"}
            onClick={() => setPhase("loading")}
            className="rounded-full bg-[#8d3e1e] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60 dark:bg-[#e7a36f] dark:text-[#1d1a16]"
          >
            {phase === "loading" ? "Trying" : "Try again"}
          </button>
        )}
      </div>
    </section>
  );
}
