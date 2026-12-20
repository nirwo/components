"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type FileState = "done" | "uploading" | "error";

type FileRow = { id: string; name: string; size: string; pct: number; state: FileState };

const seed: FileRow[] = [
  { id: "notes", name: "field-notes.pdf", size: "1.2 MB", pct: 100, state: "done" },
  { id: "lane", name: "north-lane.csv", size: "840 KB", pct: 62, state: "uploading" },
  { id: "portrait", name: "portrait.png", size: "3.4 MB", pct: 20, state: "error" },
];

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

export type UploadQueueProps = {
  files?: FileRow[];
};

/** Files moving, finished, or waiting for a retry. */
export function UploadQueue({ files = seed }: UploadQueueProps) {
  const [rows, setRows] = useState(files);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setArmed(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const pending = rows.some((row) => row.state === "uploading" && row.pct < 100);
    if (!pending) return;
    const timer = window.setInterval(() => {
      setRows((prev) =>
        prev.map((row) => {
          if (row.state !== "uploading" || row.pct >= 100) return row;
          const pct = Math.min(100, row.pct + 8);
          return { ...row, pct, state: pct >= 100 ? "done" : "uploading" };
        }),
      );
    }, 700);
    return () => window.clearInterval(timer);
  }, [rows]);

  function retry(id: string) {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, state: "uploading", pct: 12 } : row)));
  }

  return (
    <section className={shell} aria-label="Upload queue">
      <div className="flex items-center gap-2.5">
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
          <Image
            src="/icons/upload-queue.jpg"
            alt=""
            width={36}
            height={36}
            sizes="36px"
            className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
          />
        </span>
        <h3 className="text-sm font-medium tracking-tight">Upload queue</h3>
      </div>
      <ul className="mt-3 space-y-3">
        {rows.map((row) => (
          <li key={row.id}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="min-w-0 truncate font-medium">{row.name}</span>
              <span className={`shrink-0 text-xs tabular-nums ${quiet}`}>{row.size}</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={row.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${row.name} upload progress`}
              className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#efeae0] dark:bg-[#2a2723]"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${
                  row.state === "error" ? "bg-[#9d2c2c] dark:bg-[#f0b0aa]" : "bg-[#1f6a4e] dark:bg-[#8fd0b4]"
                }`}
                style={{ width: armed ? `${row.pct}%` : "0%" }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className={`tabular-nums ${row.state === "error" ? "text-[#9d2c2c] dark:text-[#f0b0aa]" : quiet}`}>
                {row.state === "done" ? "Filed" : row.state === "error" ? "The transfer stopped" : `${row.pct}%`}
              </span>
              {row.state === "error" ? (
                <button
                  type="button"
                  onClick={() => retry(row.id)}
                  className="rounded px-1 font-medium underline-offset-2 transition hover:underline active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b5522a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf6] dark:focus-visible:ring-[#e7a36f] dark:focus-visible:ring-offset-[#1d1b17]"
                >
                  Retry
                </button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
