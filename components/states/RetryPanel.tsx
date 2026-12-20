"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Phase = "error" | "loading" | "done";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

export type RetryPanelProps = {
  message?: string;
};

/** An error that can be tried again. */
export function RetryPanel({
  message = "The cedar lane did not answer. The last seal is still in place.",
}: RetryPanelProps) {
  const showErrorRef = useRef<HTMLButtonElement>(null);
  const tryAgainRef = useRef<HTMLButtonElement>(null);
  const didInteract = useRef(false);
  const [phase, setPhase] = useState<Phase>("error");

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setTimeout(() => setPhase("done"), 900);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!didInteract.current) return;
    if (phase === "done") {
      showErrorRef.current?.focus();
    } else if (phase === "error") {
      tryAgainRef.current?.focus();
    }
  }, [phase]);

  return (
    <section className={shell} aria-label="Retry panel">
      <div className="flex items-start gap-3">
        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/retry-panel.jpg"
            alt=""
            width={40}
            height={40}
            sizes="40px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-medium tracking-tight">Retry panel</h3>
          <div role="status" aria-live="polite" className="mt-1.5">
            {phase === "done" ? (
              <p className="text-sm text-[#1f6a4e] dark:text-[#8fd0b4]">The lane answered. Build 208 is intact.</p>
            ) : (
              <p className="text-sm">{phase === "loading" ? "Checking the cedar lane…" : message}</p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        {phase === "done" ? (
          <button
            ref={showErrorRef}
            type="button"
            onClick={() => {
              didInteract.current = true;
              setPhase("error");
            }}
            className={`rounded-full border border-[#e4dcd0] px-3 py-1.5 text-xs font-medium transition hover:bg-[#efeae0] active:scale-95 dark:border-[#34302a] dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
          >
            Show the error
          </button>
        ) : (
          <button
            ref={tryAgainRef}
            type="button"
            disabled={phase === "loading"}
            onClick={() => {
              didInteract.current = true;
              setPhase("loading");
            }}
            className={`rounded-full bg-[#8d3e1e] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#773318] active:scale-95 disabled:cursor-wait disabled:opacity-60 dark:bg-[#e7a36f] dark:text-[#1d1a16] dark:hover:bg-[#efb587] ${focusRing}`}
          >
            {phase === "loading" ? "Trying" : "Try again"}
          </button>
        )}
      </div>
    </section>
  );
}
