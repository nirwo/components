"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";

type Row = { id: number; kind: "in" | "out"; text: string };

const seed: Row[] = [
  { id: 1, kind: "in", text: "status" },
  { id: 2, kind: "out", text: "cedar lane healthy · 4 checks passing" },
  { id: 3, kind: "in", text: "ship --lane cedar" },
  { id: 4, kind: "out", text: "queued publish to cedar.field" },
];

const shell =
  "w-full overflow-hidden rounded-2xl border border-[#e4dcd0] bg-[#1d1a16] text-[#f4efe6] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a]";

function replyFor(command: string) {
  const word = command.split(/\s+/)[0]?.toLowerCase() ?? "";
  if (word === "help") return "commands: status, ship, time, help";
  if (word === "status") return "cedar lane healthy · 4 checks passing";
  if (word === "ship") return "queued publish to cedar.field";
  if (word === "time") return "session clock 09:14";
  return `unknown command ${word || "blank"} · try help`;
}

export type ShellPaneProps = {
  title?: string;
};

/** A small session that answers a few local commands. */
export function ShellPane({ title = "Shell pane" }: ShellPaneProps) {
  const inputId = useId();
  const [rows, setRows] = useState<Row[]>(seed);
  const [draft, setDraft] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const command = draft.trim();
    if (!command) return;
    setRows((prev) => {
      const start = prev[prev.length - 1]?.id ?? 0;
      const next: Row[] = [
        ...prev,
        { id: start + 1, kind: "in", text: command },
        { id: start + 2, kind: "out", text: replyFor(command) },
      ];
      return next.slice(-8);
    });
    setDraft("");
  }

  return (
    <section className={shell} aria-label={title}>
      <style>{`
        @keyframes cairn-caret { 50% { opacity: 0; } }
        .cairn-caret { animation: cairn-caret 1.1s steps(1) infinite; }
        @media (prefers-reduced-motion: reduce) { .cairn-caret { animation: none; } }
      `}</style>
      <div className="flex items-center justify-between border-b border-[#34302a] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 shrink-0 overflow-hidden rounded-md border border-[#3c3730]">
            <Image
              src="/icons/shell-pane.jpg"
              alt=""
              width={28}
              height={28}
              sizes="28px"
              className="h-full w-full object-cover brightness-90 contrast-105"
            />
          </span>
          <p className="text-xs font-medium tracking-tight">{title}</p>
        </div>
        <p className="rounded-full bg-[#1f6a4e] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#f4efe6]">
          tty
        </p>
      </div>
      <div className="px-4 py-3 font-mono text-[12px] leading-6" aria-live="polite">
        {rows.map((row) => (
          <p key={row.id} className="break-words">
            {row.kind === "in" ? (
              <span className="text-[#8fd0b4]">$ {row.text}</span>
            ) : (
              <span className="text-[#f4efe6]">{row.text}</span>
            )}
          </p>
        ))}
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-[#34302a] px-4 py-2">
        <label htmlFor={inputId} className="sr-only">
          Command
        </label>
        <span className="text-[#8fd0b4]" aria-hidden="true">
          $
        </span>
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="try help"
          className="min-w-0 flex-1 bg-transparent font-mono text-[12px] text-[#f4efe6] outline-none placeholder:text-[#8a8175]"
        />
        <span className="cairn-caret inline-block h-4 w-2 bg-[#e7a36f]" aria-hidden="true" />
      </form>
    </section>
  );
}
