"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type Tone = "moss" | "copper" | "sea";

type Notice = { id: string; title: string; body: string; tone: Tone };

const seed: Notice[] = [
  { id: "seal", title: "Seal is ready", body: "Build 208 can publish to the cedar lane.", tone: "moss" },
  { id: "ledger", title: "Invoice 441 retried", body: "The ledger accepted the second attempt.", tone: "copper" },
  { id: "note", title: "Amina left a note", body: "Retention looks steadier after week four.", tone: "sea" },
];

const toneBar: Record<Tone, string> = {
  moss: "bg-[#1f6a4e] dark:bg-[#8fd0b4]",
  copper: "bg-[#b5522a] dark:bg-[#e7a36f]",
  sea: "bg-[#1f4e78] dark:bg-[#a9cce6]",
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]";

export type NoticeStackProps = {
  items?: Notice[];
};

/** Dismissible notes that stack and restore. */
export function NoticeStack({ items = seed }: NoticeStackProps) {
  const restoreRef = useRef<HTMLButtonElement>(null);
  const [notes, setNotes] = useState(items);

  return (
    <section className={shell} aria-label="Notice stack">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/notice-stack.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Notice stack</h3>
        </div>
        <button
          ref={restoreRef}
          type="button"
          disabled={notes.length === items.length}
          onClick={() => setNotes(items)}
          className={`rounded px-1.5 py-0.5 text-xs font-medium underline-offset-2 transition hover:underline active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline ${quiet} ${focusRing}`}
        >
          Restore
        </button>
      </div>
      <div aria-live="polite">
        {notes.length === 0 ? (
          <p className={`mt-4 rounded-xl bg-[#efeae0] px-3 py-6 text-center text-sm dark:bg-[#2a2723] ${quiet}`}>
            All quiet on the lane.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {notes.map((note, index) => (
              <li
                key={note.id}
                className="flex gap-3 rounded-xl border border-[#e4dcd0] bg-[#fff] px-3 py-2 dark:border-[#34302a] dark:bg-[#141311]"
                style={{ marginLeft: index * 6 }}
              >
                <span className={`mt-1 h-8 w-1 shrink-0 rounded-full ${toneBar[note.tone]}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{note.title}</span>
                  <span className={`block text-xs ${quiet}`}>{note.body}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Dismiss ${note.title}`}
                  onClick={() => {
                    const remaining = notes.filter((item) => item.id !== note.id);
                    setNotes(remaining);
                    if (remaining.length === 0) {
                      requestAnimationFrame(() => restoreRef.current?.focus());
                    }
                  }}
                  className={`h-7 w-7 shrink-0 rounded-full text-lg leading-none transition hover:bg-[#efeae0] active:scale-90 dark:hover:bg-[#2a2723] ${quiet} ${focusRing}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
