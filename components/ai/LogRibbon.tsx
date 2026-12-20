"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Level = "info" | "warn" | "error" | "ok";

type Line = {
  id: number;
  time: string;
  level: Level;
  text: string;
};

const seed: Line[] = [
  { id: 1, time: "09:14:02", level: "info", text: "cedar gateway listening on :4317" },
  { id: 2, time: "09:14:08", level: "ok", text: "session issued for the north lane" },
  { id: 3, time: "09:14:11", level: "warn", text: "ledger retry 2 of 3 on invoice 441" },
  { id: 4, time: "09:14:16", level: "info", text: "mailer queued 18 digests" },
];

const upcoming: Array<Omit<Line, "id" | "time">> = [
  { level: "ok", text: "shipper published build 208 to cedar" },
  { level: "info", text: "rate window reset for key ink-live" },
  { level: "error", text: "hook cedar/events timed out after 8s" },
  { level: "ok", text: "hook replay succeeded" },
  { level: "warn", text: "p95 latency crossed 240 ms on search" },
  { level: "info", text: "compaction finished for shard 6" },
];

const levelClass: Record<Level, string> = {
  info: "text-[#a9cce6]",
  warn: "text-[#e0c48a]",
  error: "text-[#f0b0aa]",
  ok: "text-[#8fd0b4]",
};

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function stamp(step: number) {
  const total = 9 * 3600 + 14 * 60 + 16 + step * 7;
  const hh = String(Math.floor(total / 3600) % 24).padStart(2, "0");
  const mm = String(Math.floor(total / 60) % 60).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export type LogRibbonProps = {
  title?: string;
};

/** A live, pausable stream of structured service lines. */
export function LogRibbon({ title = "Log ribbon" }: LogRibbonProps) {
  const [lines, setLines] = useState<Line[]>(seed);
  const [paused, setPaused] = useState(false);
  const step = useRef(0);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      step.current += 1;
      const next = upcoming[(step.current - 1) % upcoming.length];
      const time = stamp(step.current);
      setLines((prev) => {
        const id = prev[prev.length - 1]!.id + 1;
        return [...prev, { id, time, level: next.level, text: next.text }].slice(-4);
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section className={shell} aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/log-ribbon.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">{title}</h3>
        </div>
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
          className="rounded-full border border-[#e4dcd0] px-3 py-1 text-xs font-medium transition hover:border-[#b5522a] hover:bg-[#efeae0] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:border-[#34302a] dark:hover:border-[#e7a36f] dark:hover:bg-[#2a2723] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]"
        >
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="mt-3 rounded-xl bg-[#1d1a16] px-3 py-2 font-mono text-[12px] leading-5 text-[#f4efe6]"
      >
        {lines.map((line) => (
          <p key={line.id} className="border-b border-[#34302a] py-1 last:border-b-0">
            <span className="tabular-nums text-[#a89884]">{line.time}</span>{" "}
            <span className={`uppercase ${levelClass[line.level]}`}>{line.level}</span>
            <span className="mt-0.5 block whitespace-normal break-words text-[#f4efe6]">{line.text}</span>
          </p>
        ))}
      </div>
      <p className={`mt-2 text-xs ${quiet}`}>{paused ? "Stream held" : "Tailing cedar lane"}</p>
    </section>
  );
}
