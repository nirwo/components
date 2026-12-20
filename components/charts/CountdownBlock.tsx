"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const shell =
  "w-full rounded-2xl border border-[#e4dcd0] bg-[#fffcf6] p-4 text-[#1d1a16] shadow-[0_12px_32px_-20px_rgba(70,42,20,0.5)] dark:border-[#34302a] dark:bg-[#1d1b17] dark:text-[#f4efe6]";
const quiet = "text-[#4f4940] dark:text-[#c4baad]";

function parts(total: number) {
  const safe = Math.max(0, total);
  const days = Math.floor(safe / 86400);
  const hours = Math.floor(safe / 3600) % 24;
  const minutes = Math.floor(safe / 60) % 60;
  const seconds = safe % 60;
  return [
    { unit: "Days", value: String(days).padStart(2, "0") },
    { unit: "Hours", value: String(hours).padStart(2, "0") },
    { unit: "Minutes", value: String(minutes).padStart(2, "0") },
    { unit: "Seconds", value: String(seconds).padStart(2, "0") },
  ];
}

export type CountdownBlockProps = {
  seconds?: number;
  label?: string;
};

/** Days, hours, minutes, and seconds to a window. */
export function CountdownBlock({
  seconds = 2 * 86400 + 4 * 3600 + 12 * 60 + 8,
  label = "Cedar window",
}: CountdownBlockProps) {
  const [left, setLeft] = useState(Math.max(0, seconds));

  useEffect(() => {
    setLeft(Math.max(0, seconds));
  }, [seconds]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLeft((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const cells = parts(left);

  return (
    <section className={shell} aria-label="Countdown block">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#e4dcd0] dark:border-[#3c3730]">
            <Image
              src="/icons/countdown-block.jpg"
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-full w-full object-cover dark:brightness-90 dark:contrast-105"
            />
          </span>
          <h3 className="text-sm font-medium tracking-tight">Countdown block</h3>
        </div>
        <p className={`text-xs ${quiet}`}>{label}</p>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2" aria-live="polite">
        {cells.map((cell) => (
          <div key={cell.unit} className="rounded-xl bg-[#efeae0] px-1 py-3 text-center dark:bg-[#2a2723]">
            <p className="font-serif text-2xl tabular-nums leading-none">{cell.value}</p>
            <p className={`mt-1 text-[10px] uppercase tracking-[0.12em] ${quiet}`}>{cell.unit}</p>
          </div>
        ))}
      </div>
      <p className={`mt-3 text-xs ${quiet}`}>{left === 0 ? "The window is open." : "Until the lane opens for publish."}</p>
    </section>
  );
}
