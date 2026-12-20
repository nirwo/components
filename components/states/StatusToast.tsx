"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

export type StatusToastProps = {
  title?: string;
  body?: string;
};

/** A single message with a timed progress bar. */
export function StatusToast({
  title = "Published to cedar",
  body = "The lane is serving build 208.",
}: StatusToastProps) {
  const uid = useId().replace(/:/g, "");
  const dismissRef = useRef<HTMLButtonElement>(null);
  const showRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(true);
  const [cycle, setCycle] = useState(0);

  return (
    <section className={shell} aria-label="Status toast">
      <style>{`
        @keyframes cairn-toast-${uid} { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        .cairn-toast-${uid} { animation: cairn-toast-${uid} 6s linear forwards; transform-origin: left; }
        @media (prefers-reduced-motion: reduce) { .cairn-toast-${uid} { animation: none; } }
      `}</style>
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/status-toast.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Status toast</h3>
      </div>
      <div role="status" aria-live="polite">
        {visible ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-[#e4dcd0] dark:border-[#34302a]">
            <div className="flex items-start gap-3 px-3 py-3">
              <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#1f6a4e] dark:bg-[#8fd0b4]" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{title}</span>
                <span className={`block text-xs ${quiet}`}>{body}</span>
              </span>
              <button
                ref={dismissRef}
                type="button"
                onClick={() => {
                  setVisible(false);
                  requestAnimationFrame(() => showRef.current?.focus());
                }}
                className={`rounded px-1.5 py-0.5 text-xs font-medium transition hover:bg-[#efeae0] active:scale-95 dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
              >
                Dismiss
              </button>
            </div>
            <div className="h-1 bg-[#efeae0] dark:bg-[#2a2723]" aria-hidden="true">
              <div
                key={cycle}
                onAnimationEnd={() => setVisible(false)}
                className={`cairn-toast-${uid} h-full bg-[#1f6a4e] dark:bg-[#8fd0b4]`}
              />
            </div>
          </div>
        ) : (
          <button
            ref={showRef}
            type="button"
            onClick={() => {
              setCycle((value) => value + 1);
              setVisible(true);
              requestAnimationFrame(() => dismissRef.current?.focus());
            }}
            className={`mt-3 rounded-full bg-[#1d1a16] px-3 py-1.5 text-xs font-medium text-[#f4efe6] transition hover:bg-[#34302a] active:scale-95 dark:bg-[#f4efe6] dark:text-[#1d1a16] dark:hover:bg-[#e4dcd0] ${focusRing}`}
          >
            Show the toast again
          </button>
        )}
      </div>
    </section>
  );
}
